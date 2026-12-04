(function() {

    data.patients = [];

    var patientGR = new GlideRecordSecure('x_snc_caresync_1_patient');

    patientGR.orderBy('patient_name');
    patientGR.setLimit(100);
    patientGR.query();

    while (patientGR.next()) {

        var patient = {};

        patient.sys_id = patientGR.getUniqueValue();

        // Patient information
        patient.name = patientGR.getDisplayValue('patient_name');
        patient.number = patientGR.getDisplayValue('number');
        patient.fhir_id = patientGR.getDisplayValue('u_fhir_patient_id');

        patient.age = patientGR.getDisplayValue('age');
        patient.gender = patientGR.getDisplayValue('gender');

        // Clinical information
        patient.department = patientGR.getDisplayValue('department');
        patient.diagnosis = patientGR.getDisplayValue('diagnosis');
        patient.room = patientGR.getDisplayValue('room_number');

        // Bed reference
        patient.bed = patientGR.getDisplayValue('bed_id');

        // Other patient information
        patient.blood_group = patientGR.getDisplayValue('blood_group');
        patient.admission_date = patientGR.getDisplayValue('admission_date');
        patient.phone = patientGR.getDisplayValue('phone_number');
        patient.emergency_contact = patientGR.getDisplayValue('emergency_contact');
        patient.allergies = patientGR.getDisplayValue('allergies');

        // Correct ServiceNow true/false handling
        patient.active = patientGR.getValue('active') == '1';

        data.patients.push(patient);
    }

})();
