api.controller=function($scope, $location) {

    var c = this;

    c.goBack = function() {

        $location.search({
            id: 'patients'
        });

    };

}
