api.controller = function($scope, $window) {
    var c = this;
    c.data.isListening = false;
    c.data.spokenText = '';
    c.data.botResponse = '';

    // Initialize Web Speech API Recognition
    var SpeechRecognition = $window.SpeechRecognition || $window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
        alert("Web Speech API is not supported in this browser. Please use Chrome or Edge.");
        return;
    }

    var recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.lang = 'en-US';
    recognition.interimResults = false;

    // Toggle Listening
    c.toggleListening = function() {
        if (c.data.isListening) {
            recognition.stop();
            c.data.isListening = false;
        } else {
            c.data.spokenText = '';
            c.data.botResponse = '';
            recognition.start();
            c.data.isListening = true;
        }
    };

    // On Speech Result
    recognition.onresult = function(event) {
        c.data.isListening = false;
        var transcript = event.results[0][0].transcript;
        c.data.spokenText = transcript;
        $scope.$apply();

        // Send spoken text to server to process
        c.server.get({ action: 'process_voice', text: transcript }).then(function(r) {
            c.data.botResponse = r.data.reply;
            // Speak the response back
            c.speakOut(r.data.reply);
        });
    };

    recognition.onerror = function() {
        c.data.isListening = false;
        $scope.$apply();
    };

    // Text-to-Speech Function
    c.speakOut = function(textToSpeak) {
        if ('speechSynthesis' in $window) {
            var utterance = new SpeechSynthesisUtterance(textToSpeak);
            utterance.rate = 1.0;
            utterance.pitch = 1.0;
            $window.speechSynthesis.speak(utterance);
        }
    };
};
