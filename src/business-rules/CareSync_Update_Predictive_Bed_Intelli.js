/**
 * ServiceNow Business Rule: CareSync - Update Predictive Bed Intelli
 * Table: x_snc_caresync_1_clinical_task
 * When: after
 * Scope: x_snc_caresync_1
 */

(function executeRule(current, previous /*null when async*/) {

    if (!current.patient) {
        return;
    }

    // 1. Find the corresponding Bed Management record for this Patient
    var bedGr = new GlideRecord('x_snc_caresync_1_bed_management');
    bedGr.addQuery('patient', current.patient);
    bedGr.query();

    if (!bedGr.next()) {
        return; // No bed record assigned to this patient
    }

    // 2. Query open clinical tasks to identify active bottlenecks
    var taskGr = new GlideRecord('x_snc_caresync_1_clinical_task');
    taskGr.addQuery('patient', current.patient);
    taskGr.addQuery('state', '!=', '3'); // Assuming '3' = Closed Complete
    taskGr.query();

    var openTaskCount = taskGr.getRowCount();
    var pendingDepts = [];
    var maxHoursNeeded = 1; // Default base time

    while (taskGr.next()) {
        var dept = taskGr.assigned_dept.toString() || "General Nursing";
        if (pendingDepts.indexOf(dept) === -1) {
            pendingDepts.push(dept);
        }

        // Department delay mapping (hours)
        if (dept === "Pharmacy") {
            maxHoursNeeded = Math.max(maxHoursNeeded, 1);
        } else if (dept === "Physiotherapy") {
            maxHoursNeeded = Math.max(maxHoursNeeded, 2);
        } else if (dept === "Radiology") {
            maxHoursNeeded = Math.max(maxHoursNeeded, 3);
        }
    }

    // 3. Map values directly to your Bed Management fields
    var gdt = new GlideDateTime();

    if (openTaskCount === 0) {
        // All tasks complete -> Ready for discharge sign-off
        bedGr.prediction_available = true;
        
        // Add 30 mins for final discharge sign-off
        gdt.addSeconds(1800); 
        bedGr.prediction_available_time = gdt.getValue();
        
        bedGr.prediction_confidence = 95; // High confidence when tasks are cleared
        bedGr.prediction_source = "CareSync Rules Engine";
        bedGr.bottleneck_flag = false;
        bedGr.bottleneck_department = "Physician Sign-Off";

    } else {
        // Tasks still pending -> Bottleneck detected
        bedGr.prediction_available = false;
        
        // Add calculated bottleneck hours
        gdt.addSeconds(maxHoursNeeded * 3600);
        bedGr.prediction_available_time = gdt.getValue();

        bedGr.prediction_confidence = Math.max(60, 90 - (openTaskCount * 10)); // Dynamic confidence score
        bedGr.prediction_source = "CareSync Rules Engine";
        bedGr.bottleneck_flag = true;
        bedGr.bottleneck_department = pendingDepts.join(', '); // Primary bottleneck departments
    }

    bedGr.update();

})(current, previous);
