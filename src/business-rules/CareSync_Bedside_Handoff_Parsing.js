/**
 * ServiceNow Business Rule: CareSync - Bedside Handoff Parsing
 * Table: x_snc_caresync_1_clinical_task
 * When: before
 * Scope: x_snc_caresync_1
 */

(function executeRule(current, previous /*null when async*/) {

    var noteText = (current.urgency_reason || "").toLowerCase();

    if (!noteText) {
        return;
    }

    var gdt = new GlideDateTime();

    // -------------------------------------------------------------
    // 1. DEPARTMENT & TASK TYPE EXTRACTION (RULES ENGINE)
    // -------------------------------------------------------------
    if (noteText.indexOf("paracetamol") !== -1 || noteText.indexOf("dose") !== -1 || noteText.indexOf("iv") !== -1 || noteText.indexOf("medication") !== -1) {
        current.assigned_dept = "Pharmacy";
        current.task_type = "Medication Administration";

        if (!current.medication_name) {
            current.medication_name = "Paracetamol 500mg";
        }

        // Auto-generate barcode tracking ID if empty
        if (!current.barcode_scan_id) {
            current.barcode_scan_id = "MED-PAR-500MG-" + Math.floor(1000 + Math.random() * 9000);
        }

    } else if (noteText.indexOf("x-ray") !== -1 || noteText.indexOf("scan") !== -1 || noteText.indexOf("ct") !== -1 || noteText.indexOf("radiology") !== -1) {
        current.assigned_dept = "Radiology";
        current.task_type = "Diagnostic Test";

    } else if (noteText.indexOf("diet") !== -1 || noteText.indexOf("food") !== -1 || noteText.indexOf("meal") !== -1) {
        current.assigned_dept = "Dietetics";
        current.task_type = "Dietary Order";

    } else if (noteText.indexOf("physio") !== -1 || noteText.indexOf("therapy") !== -1) {
        current.assigned_dept = "Physiotherapy";
        current.task_type = "Physical Therapy";

    } else {
        current.assigned_dept = "General Nursing";
        current.task_type = "Bedside Handoff";
    }

    // -------------------------------------------------------------
    // 2. PRIORITY, SCHEDULING & ESCALATION AUTO-FILL
    // -------------------------------------------------------------
    if (noteText.indexOf("urgent") !== -1 || noteText.indexOf("stat") !== -1 || noteText.indexOf("post-op") !== -1 || noteText.indexOf("critical") !== -1 || noteText.indexOf("immediate") !== -1) {
        current.priority = '1'; // 1 - Critical

        // STAT orders scheduled immediately (current time)
        current.dose_scheduled_time = gdt.getValue();

    } else {
        current.priority = '2'; // 2 - High

        // Standard orders scheduled 2 hours ahead
        gdt.addSeconds(7200);
        current.dose_scheduled_time = gdt.getValue();
    }

    // Auto-assign current user as administering nurse if blank
    if (!current.administering_nurse) {
        current.administering_nurse = gs.getUserID();
    }

    // -------------------------------------------------------------
    // 3. ATTEMPT NATIVE GENERATIVE AI CONTROLLER (IF CONNECTED)
    // -------------------------------------------------------------
    try {
        var inputs = {};
        inputs['prompt'] = "Extract clinical details from: " + current.urgency_reason + " in JSON format with keys task_type, assigned_dept, priority, medication_name.";

        var result = sn_fd.FlowAPI.getRunner()
            .action('sn_generative_ai.generic_prompt')
            .inForeground()
            .withInputs(inputs)
            .run();

        var outputs = result.getOutputs();
        if (outputs && outputs['response']) {
            gs.info("CareSync GenAI Raw Output: " + outputs['response']);
        }
    } catch (ex) {
        gs.info("CareSync GenAI Controller fallback activated: " + ex.getMessage());
    }

})(current, previous);
