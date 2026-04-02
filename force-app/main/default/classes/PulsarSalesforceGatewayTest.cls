@IsTest
private class PulsarSalesforceGatewayTest {
    @IsTest
    static void loadRecordReturnsNormalizedFields() {
        User currentUser = [
            SELECT Id, Name
            FROM User
            WHERE Id = :UserInfo.getUserId()
        ];

        Test.startTest();
        PulsarSalesforceGateway.RecordModel model =
            PulsarSalesforceGateway.loadRecord('User', currentUser.Id);
        Test.stopTest();

        System.assertNotEquals(null, model);
        System.assertEquals('User', model.objectApiName);
        System.assertEquals(currentUser.Id, model.id);
        System.assertEquals(currentUser.Name, model.fields.get('Name'));
    }

    @IsTest
    static void getObjectSchemaReturnsFieldMetadata() {
        Test.startTest();
        PulsarSalesforceGateway.SchemaResponse schema =
            PulsarSalesforceGateway.getObjectSchema('Account');
        Test.stopTest();

        System.assertNotEquals(null, schema);
        System.assertNotEquals(null, schema.fields);
        System.assert(schema.fields.size() > 0);

        Boolean foundName = false;
        String expectedLabel = Account.Name.getDescribe().getLabel();
        for (PulsarSalesforceGateway.FieldModel field : schema.fields) {
            if (field.apiName == 'Name') {
                foundName = true;
                System.assertEquals(expectedLabel, field.label);
                break;
            }
        }

        System.assert(foundName, 'Expected Name field metadata to be returned.');
    }

    @IsTest
    static void getLayoutReturnsStructuredRows() {
        Test.startTest();
        PulsarSalesforceGateway.LayoutModel layout =
            PulsarSalesforceGateway.getLayout('Account', 'view');
        Test.stopTest();

        System.assertNotEquals(null, layout);
        System.assertEquals(1, layout.sections.size());
        System.assert(layout.sections[0].rows.size() > 0);
        System.assert(layout.sections[0].rows[0].items.size() > 0);
        System.assertEquals(
            'field',
            layout.sections[0].rows[0].items[0].components[0].type
        );
    }
}
