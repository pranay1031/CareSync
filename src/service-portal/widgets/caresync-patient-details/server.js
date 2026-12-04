(function() {

    data.patient = null;
    data.error = '';

    // Get patient sys_id from URL
    var patientId = $sp.getParameter('sys_id');

    if (!patientId) {
        data.error = 'No patient was selected.';
        return;
    }

    var patientGR = new GlideRecordSecure('x_snc_caresync_1_patient');

    if (!patientGR.get(patientId)) {
        data.error = 'Patient record not found.';
        return;
    }

    data.patient = {
        sys_id: patientGR.getUniqueValue(),

        name: patientGR.getDisplayValue('patient_name'),
        number: patientGR.getDisplayValue('number'),
        fhir_id: patientGR.getDisplayValue('u_fhir_patient_id'),

        age: patientGR.getDisplayValue('age'),
        gender: patientGR.getDisplayValue('gender'),
        blood_group: patientGR.getDisplayValue('blood_group'),

        department: patientGR.getDisplayValue('department'),
        diagnosis: patientGR.getDisplayValue('diagnosis'),

        room: patientGR.getDisplayValue('room_number'),

        // IMPORTANT:
        // Display value instead of reference sys_id
        bed: patientGR.getDisplayValue('bed_id'),

        admission_date: patientGR.getDisplayValue('admission_date'),

        phone: patientGR.getDisplayValue('phone_number'),
        emergency_contact: patientGR.getDisplayValue('emergency_contact'),
        allergies: patientGR.getDisplayValue('allergies'),

        active: patientGR.getValue('active') == '1'
    };

})();
