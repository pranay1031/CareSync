api.controller = function($scope, $interval) {

    var c = this;

    c.updateClock = function() {

        var now = new Date();

        var hour = now.getHours();

        if (hour < 12) {
            c.greeting = "morning";
        } else if (hour < 17) {
            c.greeting = "afternoon";
        } else {
            c.greeting = "evening";
        }

        c.currentTime = now.toLocaleTimeString([], {
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit'
        });

        c.currentDate = now.toLocaleDateString([], {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });

    };

    c.updateClock();

    var timer = $interval(c.updateClock, 1000);

    $scope.$on('$destroy', function() {
        $interval.cancel(timer);
    });

};
