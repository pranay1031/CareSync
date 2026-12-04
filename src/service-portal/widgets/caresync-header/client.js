api.controller=function($scope, $location) {

    var c = this;

    c.goHome = function() {

        $location.url('?id=home');

    };

}
