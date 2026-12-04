(function() {

    data.stats = {
        patients: 0,
        activePatients: 0,
        carePlans: 0,
        clinicalTasks: 0,
        beds: 0,
        availableBeds: 0,
        medications: 0,
        administeredMedications: 0,
        breachedTasks: 0
    };

    data.departments = {};
    data.bedStatus = {};
    data.taskStatus = {};
    data.medicationStatus = {};
    data.admissions = [];

    // --------------------------------------------------
    // PATIENTS
    // --------------------------------------------------

    var patient = new GlideRecordSecure('x_snc_caresync_1_patient');

    while (patient.next()) {

        data.stats.patients++;

        if (patient.getValue('active') == 'true') {
            data.stats.activePatients++;
        }

        var dept = patient.getDisplayValue('department');

        if (dept) {
            if (!data.departments[dept])
                data.departments[dept] = 0;

            data.departments[dept]++;
        }
    }


    // --------------------------------------------------
    // CARE PLANS
    // --------------------------------------------------

    var carePlan = new GlideRecordSecure('x_snc_caresync_1_care_plan');

    while (carePlan.next()) {
        data.stats.carePlans++;
    }


    // --------------------------------------------------
    // CLINICAL TASKS
    // --------------------------------------------------

    var task = new GlideRecordSecure('x_snc_caresync_1_clinical_task');

    while (task.next()) {

        data.stats.clinicalTasks++;

        if (task.getValue('sla_breached') == 'true') {
            data.stats.breachedTasks++;
        }

        var taskType = task.getDisplayValue('task_type');

        if (taskType) {

            if (!data.taskStatus[taskType])
                data.taskStatus[taskType] = 0;

            data.taskStatus[taskType]++;
        }
    }


    // --------------------------------------------------
    // BED MANAGEMENT
    // --------------------------------------------------

    var bed = new GlideRecordSecure('x_snc_caresync_1_bed_management');

    while (bed.next()) {

        data.stats.beds++;

        var bedStatus = bed.getDisplayValue('bed_status');

        if (bedStatus) {

            if (!data.bedStatus[bedStatus])
                data.bedStatus[bedStatus] = 0;

            data.bedStatus[bedStatus]++;

            if (
                bedStatus.toLowerCase() == 'available' ||
                bedStatus.toLowerCase() == 'vacant'
            ) {
                data.stats.availableBeds++;
            }
        }
    }


    // --------------------------------------------------
    // MEDICATION ADMINISTRATION
    // --------------------------------------------------

    var medication =
        new GlideRecordSecure(
            'x_snc_caresync_1_medication_administration_record'
        );

    while (medication.next()) {

        data.stats.medications++;

        var doseStatus =
            medication.getDisplayValue('dose_status');

        if (doseStatus) {

            if (!data.medicationStatus[doseStatus])
                data.medicationStatus[doseStatus] = 0;

            data.medicationStatus[doseStatus]++;

            if (
                doseStatus.toLowerCase() == 'administered'
            ) {
                data.stats.administeredMedications++;
            }
        }
    }


    // --------------------------------------------------
    // LAST 7 DAYS ADMISSIONS
    // --------------------------------------------------

    var today = new GlideDateTime();

    today.setDisplayValue(
        today.getDisplayValue().substring(0, 10) + ' 00:00:00'
    );

    var admissionDays = {};

    for (var i = 6; i >= 0; i--) {

        var day = new GlideDateTime(today);

        day.addDaysUTC(-i);

        var dateString =
            day.getValue().substring(0, 10);

        admissionDays[dateString] = 0;
    }


    var admissions =
        new GlideRecordSecure('x_snc_caresync_1_patient');

    admissions.addNotNullQuery('admission_date');

    admissions.query();

    while (admissions.next()) {

        var admissionDate =
            admissions.getValue('admission_date');

        if (admissionDate) {

            var admissionDay =
                admissionDate.substring(0, 10);

            if (
                admissionDays.hasOwnProperty(admissionDay)
            ) {
                admissionDays[admissionDay]++;
            }
        }
    }


    for (var date in admissionDays) {

        data.admissions.push({
            date: date,
            count: admissionDays[date]
        });
    }


})();
