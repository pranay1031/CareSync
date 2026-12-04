(function() {

    data.doctor_name = gs.getUserDisplayName();
    data.doctor_user = gs.getUserID();

    // -----------------------------------------
    // PATIENT COUNT
    // -----------------------------------------
    var patientGR = new GlideRecordSecure('x_snc_caresync_1_patient');
    patientGR.addActiveQuery();
    patientGR.query();

    data.patient_count = patientGR.getRowCount();


    // -----------------------------------------
    // CLINICAL TASKS
    // -----------------------------------------
    var taskGR = new GlideRecordSecure('x_snc_caresync_1_clinical_task');

    // Try to find tasks assigned to the current doctor.
    // Works when the field stores the user's sys_id.
    var taskQuery = taskGR.addQuery('u_assigned_doctor', gs.getUserID());
    taskQuery.addOrCondition('u_assigned_doctor', gs.getUserName());

    taskGR.query();

    data.my_tasks = taskGR.getRowCount();


    // -----------------------------------------
    // URGENT / HIGH PRIORITY TASKS
    // -----------------------------------------
    var urgentGR = new GlideRecordSecure('x_snc_caresync_1_clinical_task');

    urgentGR.addQuery('priority', '1');
    urgentGR.query();

    data.urgent_tasks = urgentGR.getRowCount();


    // -----------------------------------------
    // MEDICATION ACTIVITY
    // -----------------------------------------
    var medGR = new GlideRecordSecure(
        'x_snc_caresync_1_medication_administration_record'
    );

    medGR.query();

    data.medications = medGR.getRowCount();


    // -----------------------------------------
    // BED OCCUPANCY
    // -----------------------------------------
    var bedGR = new GlideRecordSecure(
        'x_snc_caresync_1_bed_management'
    );

    bedGR.query();

    var totalBeds = bedGR.getRowCount();
    var occupiedBeds = 0;

    while (bedGR.next()) {

        var status = bedGR.getValue('bed_status');

        if (
            status == 'occupied' ||
            status == 'Occupied' ||
            status == '1'
        ) {
            occupiedBeds++;
        }
    }

    data.total_beds = totalBeds;
    data.occupied_beds = occupiedBeds;

    if (totalBeds > 0) {
        data.bed_occupancy = Math.round(
            (occupiedBeds / totalBeds) * 100
        );
    } else {
        data.bed_occupancy = 0;
    }


    // -----------------------------------------
    // RECENT ACTIVITY
    // -----------------------------------------
    data.activity = [];

    var activityGR = new GlideRecordSecure(
        'x_snc_caresync_1_clinical_task'
    );

    activityGR.orderByDesc('sys_updated_on');
    activityGR.setLimit(5);
    activityGR.query();

    while (activityGR.next()) {

        data.activity.push({
            patient: activityGR.getDisplayValue('u_patient_name'),
            task: activityGR.getDisplayValue('task_type'),
            updated: activityGR.getDisplayValue('sys_updated_on')
        });
    }

})();
