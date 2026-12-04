api.controller = function($scope, $element, $timeout) {
  var c = this;
  c.isListening = false;

  var SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

  if (!SpeechRecognition) {
    alert("Speech recognition is not supported in this browser. Please use Chrome or Edge.");
    return;
  }

  var recognition = new SpeechRecognition();
  recognition.continuous = true;
  recognition.interimResults = false;
  recognition.lang = 'en-US';

  // Direct DOM lookup for Handoff Note textarea
  function getTargetTextarea() {
    var el = document.querySelector('textarea[name="handoff_notes"]') || 
             document.querySelector('textarea[name="IO:handoff_notes"]');
    if (!el) {
      var allTextareas = document.querySelectorAll('textarea');
      if (allTextareas.length > 0) {
        el = allTextareas[allTextareas.length - 1];
      }
    }
    return el;
  }

  // Handle transcribed speech
  recognition.onresult = function(event) {
    var transcript = '';
    for (var i = event.resultIndex; i < event.results.length; ++i) {
      if (event.results[i].isFinal) {
        transcript += event.results[i][0].transcript;
      }
    }

    if (!transcript) return;

    $timeout(function() {
      var textarea = getTargetTextarea();
      if (textarea) {
        var currentVal = textarea.value || '';
        var newVal = currentVal ? (currentVal + ' ' + transcript.trim()) : transcript.trim();
        
        textarea.value = newVal;
        textarea.dispatchEvent(new Event('input', { bubbles: true }));
        textarea.dispatchEvent(new Event('change', { bubbles: true }));
      }
    });
  };

  recognition.onerror = function(event) {
    console.error("Speech Recognition Error:", event.error);
    c.stopListening();
  };

  recognition.onend = function() {
    c.stopListening();
  };

  c.stopListening = function() {
    c.isListening = false;
    var label = document.getElementById('caresync_mic_label');
    var btn = document.getElementById('caresync_mic_btn');
    if (label) label.innerText = 'Click to Speak';
    if (btn) btn.classList.remove('btn-danger');
    $timeout(function(){ $scope.$apply(); });
  };

  c.toggleDictation = function(e) {
    if (e) e.preventDefault();

    var label = document.getElementById('caresync_mic_label');
    var btn = document.getElementById('caresync_mic_btn');

    if (c.isListening) {
      recognition.stop();
      c.stopListening();
    } else {
      try {
        recognition.start();
        c.isListening = true;
        if (label) label.innerText = 'Listening... Speak now';
        if (btn) btn.classList.add('btn-danger');
      } catch (err) {
        console.error("Start Error:", err);
      }
    }
  };

  // Fallback direct event listener in case Angular ng-click is suppressed
  $timeout(function() {
    var btn = document.getElementById('caresync_mic_btn');
    if (btn) {
      btn.onclick = function(e) {
        c.toggleDictation(e);
      };
    }
  }, 500);
};
