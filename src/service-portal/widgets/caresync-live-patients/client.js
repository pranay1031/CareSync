api.controller=function($scope, $location) {

    var c = this;

    c.searchText = '';

    c.openPatient = function(sys_id) {

        if (!sys_id) {
            return;
        }

        $location.search({
            id: 'patient_details',
            sys_id: sys_id
        });

    };

}
