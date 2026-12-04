(function() {
    if (input && input.action === 'process_voice') {
        var userText = input.text.toLowerCase();
        
        // Mock processing logic (Substitute with GenAI or Table Query later)
        if (userText.indexOf("john") !== -1 || userText.indexOf("patient") !== -1) {
            data.reply = "Patient John Doe is currently resting in Room 302 and is in stable condition.";
        } else if (userText.indexOf("handoff") !== -1 || userText.indexOf("paracetamol") !== -1) {
            data.reply = "Handoff note recorded. Medication order sent to Pharmacy.";
        } else {
            data.reply = "I received your voice message: " + input.text;
        }
    }
})();
