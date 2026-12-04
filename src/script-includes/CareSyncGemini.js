/**
 * ServiceNow Script Include: CareSyncGemini
 * API Name: x_snc_caresync_1.CareSyncGemini
 * Scope: x_snc_caresync_1
 */

var CareSyncGemini = Class.create();

CareSyncGemini.prototype = {

    initialize: function() {
    },

    ask: function(userQuestion, role, patientContext) {

        var prompt =
            "You are CareSync AI, a hospital support assistant.\n\n" +

            "USER ROLE:\n" +
            role + "\n\n" +

            "PATIENT CONTEXT:\n" +
            patientContext + "\n\n" +

            "USER QUESTION:\n" +
            userQuestion + "\n\n" +

            "RULES:\n" +
            "1. Never claim to be a real doctor.\n" +
            "2. Provide general medical information and explain approved hospital information.\n" +
            "3. Do not independently diagnose serious conditions.\n" +
            "4. Do not prescribe or change medication.\n" +
            "5. If the question requires a doctor's clinical decision, tell the user that a doctor must review it.\n" +
            "6. If the user appears to have an emergency, advise them to contact hospital emergency staff immediately.\n" +
            "7. Respect the user's ServiceNow role.\n" +
            "8. Never reveal information belonging to another patient.\n" +
            "9. Keep the response concise and easy to understand.\n" +
            "10. Respond in the same language used by the user.";

        var rm = new sn_ws.RESTMessageV2(
            'chatbot api',
            'Generate Content'
        );

        rm.setRequestHeader(
            'Content-Type',
            'application/json'
        );

        var requestBody = {
            contents: [
                {
                    parts: [
                        {
                            text: prompt
                        }
                    ]
                }
            ]
        };

        rm.setRequestBody(JSON.stringify(requestBody));

        var response = rm.execute();

        var status = response.getStatusCode();
        var body = response.getBody();

        if (status != 200) {
            gs.error(
                'CareSync Gemini Error: ' +
                status +
                ' - ' +
                body
            );

            return 'Sorry, I could not process your request right now.';
        }

        try {

            var json = JSON.parse(body);

            return json.candidates[0]
                .content.parts[0]
                .text;

        } catch (e) {

            gs.error(
                'CareSync Gemini Parse Error: ' +
                e.message
            );

            return 'Sorry, I received an invalid response from the AI service.';
        }
    },

    type: 'CareSyncGemini'
};
