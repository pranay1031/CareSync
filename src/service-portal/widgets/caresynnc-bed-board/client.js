api.controller = function($scope) {
  var c = this;

  c.openBedDetails = function(bed) {
    alert("Bed Intelligence: " + bed.bed_number + "\nStatus: " + bed.status + "\nEstimated Availability: " + bed.eta + "\nBottleneck: " + bed.department);
  };
};
