(function() {
    data.beds = [];
    var available = 0;

    var gr = new GlideRecordSecure('x_snc_caresync_1_bed_management');
    gr.query();
    
    while (gr.next()) {
        var statusVal = gr.getDisplayValue('bed_status') || 'Occupied';
        var isAvailable = statusVal.toLowerCase() === 'available';
        
        if (isAvailable) {
            available++;
        }

        data.beds.push({
            sys_id: gr.getUniqueValue(),
            bed_number: gr.getValue('bed_number') || 'Bed',
            status: statusVal,
            eta: gr.getValue('prediction_available_time') || 'In progress',
            bottleneck: gr.getValue('bottleneck_flag') === 'true' || gr.getValue('bottleneck_flag') == true,
            department: gr.getValue('bottleneck_department') || 'None'
        });
    }
    
    data.availableCount = available;
})();
