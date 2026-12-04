(function() {
  if (input && input.scannedId) {
     
     var scannedBarcode = input.scannedId.trim();
     
     // 1. Try to find a Patient record
     var patientGR = new GlideRecordSecure('x_snc_caresync_1_patient'); 
     
     if (patientGR.get('number', scannedBarcode)) {
        
        data.type = 'patient'; 
        data.record = {
           number: patientGR.getValue('number'), 
           patient_name: patientGR.getValue('patient_name') || 'Unknown',
           age: patientGR.getValue('age') || 'N/A',
           blood_group: patientGR.getDisplayValue('blood_group') || 'Not specified',
           diagnosis: patientGR.getValue('diagnosis') || 'No diagnosis recorded',
           allergies: patientGR.getValue('allergies') || 'None recorded',
           emergency_contact: patientGR.getValue('emergency_contact') || 'N/A'
        };
        data.error = null; 
        
     } else {
        
        // 2. Try to find a Task record
        var taskGR = new GlideRecordSecure('task');
        
        if (taskGR.get('number', scannedBarcode)) {
           
           data.type = 'task'; 
           data.record = {
              number: taskGR.getValue('number'),
              short_description: taskGR.getValue('short_description') || 'No description provided.'
           };
           data.error = null;
           
        } else {
           
           data.record = null;
           data.error = "No Patient or Task found matching barcode: " + scannedBarcode;
           
        }
     }
  }
})();
