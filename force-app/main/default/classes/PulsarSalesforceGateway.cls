public with sharing class PulsarSalesforceGateway {
    private static final Integer MAX_FIELDS = 24;

    public class RecordModel {
        @AuraEnabled public String id;
        @AuraEnabled public String objectApiName;
        @AuraEnabled public Map<String, String> fields;
    }

    public class SchemaResponse {
        @AuraEnabled public List<FieldModel> fields;
    }

    public class FieldModel {
        @AuraEnabled public String apiName;
        @AuraEnabled public String label;
        @AuraEnabled public String dataType;
        @AuraEnabled public Boolean required;
        @AuraEnabled public Boolean nillable;
        @AuraEnabled public Boolean createable;
        @AuraEnabled public Boolean updateable;
        @AuraEnabled public String inlineHelpText;
        @AuraEnabled public Integer precision;
        @AuraEnabled public Integer scale;
        @AuraEnabled public Integer digits;
        @AuraEnabled public Boolean nameField;
        @AuraEnabled public String extraTypeInfo;
    }

    public class LayoutModel {
        @AuraEnabled public List<LayoutSectionModel> sections;
    }

    public class LayoutSectionModel {
        @AuraEnabled public String heading;
        @AuraEnabled public List<LayoutRowModel> rows;
        @AuraEnabled public Integer columns;
    }

    public class LayoutRowModel {
        @AuraEnabled public List<LayoutItemModel> items;
    }

    public class LayoutItemModel {
        @AuraEnabled public String label;
        @AuraEnabled public Boolean required;
        @AuraEnabled public Boolean editableForNew;
        @AuraEnabled public Boolean editableForUpdate;
        @AuraEnabled public Boolean placeholder;
        @AuraEnabled public List<LayoutComponentModel> components;
    }

    public class LayoutComponentModel {
        @AuraEnabled public String type;
        @AuraEnabled public String value;
        @AuraEnabled public String fieldType;
    }

    @AuraEnabled(cacheable=true)
    public static RecordModel loadRecord(String objectApiName, String recordId) {
        Schema.SObjectType sObjectType = getSObjectType(objectApiName);
        Map<String, Schema.SObjectField> fieldMap = sObjectType.getDescribe().fields.getMap();
        List<String> queryFields = getQueryableFieldNames(fieldMap);

        if (queryFields.isEmpty()) {
            throw new AuraHandledException('No accessible fields are available for ' + objectApiName + '.');
        }

        String soql = 'SELECT ' + String.join(queryFields, ', ')
            + ' FROM ' + objectApiName
            + ' WHERE Id = :recordId LIMIT 1';

        SObject row = Database.query(soql);
        RecordModel model = new RecordModel();
        model.id = String.valueOf(row.get('Id'));
        model.objectApiName = objectApiName;
        model.fields = new Map<String, String>();

        for (String fieldName : queryFields) {
            Object value = row.get(fieldName);
            model.fields.put(fieldName, value == null ? null : String.valueOf(value));
        }

        return model;
    }

    @AuraEnabled(cacheable=true)
    public static SchemaResponse getObjectSchema(String objectApiName) {
        Schema.SObjectType sObjectType = getSObjectType(objectApiName);
        Map<String, Schema.SObjectField> fieldMap = sObjectType.getDescribe().fields.getMap();
        List<String> fieldNames = getQueryableFieldNames(fieldMap);

        SchemaResponse response = new SchemaResponse();
        response.fields = new List<FieldModel>();

        for (String fieldName : fieldNames) {
            Schema.DescribeFieldResult describe = fieldMap.get(fieldName).getDescribe();
            FieldModel model = new FieldModel();
            model.apiName = describe.getName();
            model.label = describe.getLabel();
            model.dataType = String.valueOf(describe.getType()).toLowerCase();
            model.required = !describe.isNillable() && !describe.isDefaultedOnCreate();
            model.nillable = describe.isNillable();
            model.createable = describe.isCreateable();
            model.updateable = describe.isUpdateable();
            model.inlineHelpText = describe.getInlineHelpText();
            model.precision = describe.getPrecision();
            model.scale = describe.getScale();
            model.digits = describe.getDigits();
            model.nameField = describe.isNameField();
            model.extraTypeInfo = describe.getSoapType() == null ? null : String.valueOf(describe.getSoapType());
            response.fields.add(model);
        }

        return response;
    }

    @AuraEnabled(cacheable=true)
    public static LayoutModel getLayout(String objectApiName, String mode) {
        Schema.SObjectType sObjectType = getSObjectType(objectApiName);
        Map<String, Schema.SObjectField> fieldMap = sObjectType.getDescribe().fields.getMap();
        List<String> fieldNames = getQueryableFieldNames(fieldMap);

        LayoutModel layout = new LayoutModel();
        layout.sections = new List<LayoutSectionModel>();

        LayoutSectionModel section = new LayoutSectionModel();
        section.heading = mode == 'edit' ? 'Edit' : 'Details';
        section.columns = 2;
        section.rows = new List<LayoutRowModel>();

        for (Integer index = 0; index < fieldNames.size(); index += 2) {
            LayoutRowModel row = new LayoutRowModel();
            row.items = new List<LayoutItemModel>();

            for (Integer offset = 0; offset < 2 && index + offset < fieldNames.size(); offset++) {
                String fieldName = fieldNames[index + offset];
                Schema.DescribeFieldResult describe = fieldMap.get(fieldName).getDescribe();

                LayoutItemModel item = new LayoutItemModel();
                item.label = describe.getLabel();
                item.required = !describe.isNillable() && !describe.isDefaultedOnCreate();
                item.editableForNew = describe.isCreateable();
                item.editableForUpdate = describe.isUpdateable();
                item.placeholder = false;
                item.components = new List<LayoutComponentModel>();

                LayoutComponentModel component = new LayoutComponentModel();
                component.type = 'field';
                component.value = fieldName;
                component.fieldType = String.valueOf(describe.getType()).toLowerCase();
                item.components.add(component);

                row.items.add(item);
            }

            section.rows.add(row);
        }

        layout.sections.add(section);
        return layout;
    }

    private static Schema.SObjectType getSObjectType(String objectApiName) {
        if (String.isBlank(objectApiName)) {
            throw new AuraHandledException('objectApiName is required.');
        }

        Schema.SObjectType sObjectType = Schema.getGlobalDescribe().get(objectApiName);
        if (sObjectType == null) {
            throw new AuraHandledException('Unknown object: ' + objectApiName);
        }

        return sObjectType;
    }

    private static List<String> getQueryableFieldNames(Map<String, Schema.SObjectField> fieldMap) {
        List<String> preferredFields = new List<String>();

        for (Schema.SObjectField fieldToken : fieldMap.values()) {
            Schema.DescribeFieldResult describe = fieldToken.getDescribe();
            if (!isSupportedField(describe)) {
                continue;
            }

            if (describe.isNameField()) {
                preferredFields.add(describe.getName());
            }
        }

        preferredFields.sort();

        for (Schema.SObjectField fieldToken : fieldMap.values()) {
            Schema.DescribeFieldResult describe = fieldToken.getDescribe();
            String fieldName = describe.getName();

            if (!isSupportedField(describe) || preferredFields.contains(fieldName)) {
                continue;
            }

            preferredFields.add(fieldName);
            if (preferredFields.size() >= MAX_FIELDS) {
                break;
            }
        }

        if (!preferredFields.contains('Id') && fieldMap.containsKey('Id')) {
            preferredFields.add(0, 'Id');
        }

        if (preferredFields.size() > MAX_FIELDS) {
            List<String> limitedFields = new List<String>();
            for (Integer index = 0; index < MAX_FIELDS; index++) {
                limitedFields.add(preferredFields[index]);
            }
            return limitedFields;
        }

        return preferredFields;
    }

    private static Boolean isSupportedField(Schema.DescribeFieldResult describe) {
        if (!describe.isAccessible()) {
            return false;
        }

        if (describe.getType() == Schema.DisplayType.Base64) {
            return false;
        }

        return !describe.isCalculated() || describe.isNameField();
    }
}
