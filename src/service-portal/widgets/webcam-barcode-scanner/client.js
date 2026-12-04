api.controller = function($scope, $timeout) {
  var c = this;
  var isProcessing = false;

  function playSuccessBeep() {
      var AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return; 

      var audioCtx = new AudioContext();
      var oscillator = audioCtx.createOscillator();
      var gainNode = audioCtx.createGain();

      oscillator.type = 'sine'; 
      oscillator.frequency.value = 880; 
      gainNode.gain.value = 0.1; 

      oscillator.connect(gainNode);
      gainNode.connect(audioCtx.destination);

      oscillator.start();
      
      setTimeout(function() {
          oscillator.stop();
      }, 150); 
  }

  $timeout(function() {
      var html5QrcodeScanner = new Html5QrcodeScanner(
          "reader", 
          { 
              fps: 10, 
              qrbox: {width: 250, height: 250},
              videoConstraints: { facingMode: "environment" } 
          }
      );
      
      function onScanSuccess(decodedText) {
          if (isProcessing) return; 
          isProcessing = true;
          
          playSuccessBeep();
          
          c.data.scannedId = decodedText;
          c.server.update().then(function() {
              $timeout(function() {
                  isProcessing = false;
                  c.data.scannedId = null; 
              }, 3000);
          });
      }
      
      html5QrcodeScanner.render(onScanSuccess);
  });
};
