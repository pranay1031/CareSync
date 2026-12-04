(function() {

    data.userName = gs.getUserDisplayName();

    if (!data.userName) {
        data.userName = 'User';
    }

    var nameParts = data.userName.split(' ');

    if (nameParts.length >= 2) {

        data.initials =
            nameParts[0].charAt(0).toUpperCase() +
            nameParts[nameParts.length - 1]
                .charAt(0)
                .toUpperCase();

    } else {

        data.initials =
            data.userName
                .substring(0, 2)
                .toUpperCase();

    }

})();
