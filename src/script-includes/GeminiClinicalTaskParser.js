/**
 * ServiceNow Script Include: GeminiClinicalTaskParser
 * API Name: x_snc_caresync_1.GeminiClinicalTaskParser
 * Scope: x_snc_caresync_1
 */

var GeminiClinicalTaskParser = Class.create();
GeminiClinicalTaskParser.prototype = {
    initialize: function() {},

    parseInstruction: function(freeText) {
        try {
            var prompt = "You are a hospital task router. Given a nurse's free-text " +
                "instruction, return ONLY valid JSON (no markdown, no extra text) with keys: " +
                "task_type (one of: Bedside Handoff, Medication Administration, Diagnostic Test, " +
                "Dietary Order), assigned_dept (one of: Pharmacy, Radiology, Dietetics, " +
                "Physiotherapy), priority (one of: 1, 2, 3, 4), medication_name (string, empty " +
                "if not applicable), confidence (integer 0-100). Instruction: \"" + freeText + "\"";

            var request = new sn_ws.RESTMessageV2();
            request.setHttpMethod('post');
            var apiKey = gs.getProperty('x_snc_caresync_1.caresync.gemini.api_key') || gs.getProperty('caresync.gemini.api_key');
            if (!apiKey || apiKey === 'YOUR_GEMINI_API_KEY_HERE') {
                gs.warn('GeminiClinicalTaskParser skipped: Gemini API key is not configured.');
                return { task_type: '', assigned_dept: '', priority: '3', medication_name: '', ai_confidence: 0 };
            }
            request.setEndpoint('https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent');
            request.setRequestHeader('x-goog-api-key', apiKey);
            request.setRequestHeader('Content-Type', 'application/json');
            request.setRequestBody(JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] }));

            var response = request.execute();
            var body = JSON.parse(response.getBody());
            var rawText = body.candidates[0].content.parts[0].text;
            rawText = rawText.replace(/```json|```/g, '').trim();
            var parsed = JSON.parse(rawText);

            return {
                task_type: parsed.task_type || '',
                assigned_dept: parsed.assigned_dept || '',
                priority: parsed.priority || '3',
                medication_name: parsed.medication_name || '',
                ai_confidence: parsed.confidence || 0
            };
        } catch (e) {
            gs.error('GeminiClinicalTaskParser failed: ' + e.message);
            return { task_type: '', assigned_dept: '', priority: '3', medication_name: '', ai_confidence: 0 };
        }
    },

    type: 'GeminiClinicalTaskParser'
};
