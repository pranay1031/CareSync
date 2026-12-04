/**
 * ServiceNow Script Include: FHIREmrClient
 * API Name: x_snc_caresync_1.FHIREmrClient
 * Scope: x_snc_caresync_1
 */

var FHIREmrClient = Class.create();
FHIREmrClient.prototype = {
    initialize: function() {
        this.endpoint = 'https://hapi.fhir.org/baseR4';
    },

    _get: function(path) {
        var r = new sn_ws.RESTMessageV2();
        r.setHttpMethod('GET');
        r.setEndpoint(this.endpoint + '/' + path);
        r.setRequestHeader('Accept', 'application/fhir+json');
        var response = r.execute();
        return JSON.parse(response.getBody());
    },

    _entries: function(bundle) {
        if (!bundle || !bundle.entry) return [];
        return bundle.entry.map(function(e) { return e.resource; });
    },

    getVitals: function(fhirId) {
        try {
            return this._entries(this._get('Observation?patient=' + fhirId + '&category=vital-signs&_sort=-date&_count=10'));
        } catch (e) { gs.error('[FHIREmrClient] getVitals: ' + e.message); return []; }
    },
    getLabs: function(fhirId) {
        try {
            return this._entries(this._get('Observation?patient=' + fhirId + '&category=laboratory&_sort=-date&_count=10'));
        } catch (e) { gs.error('[FHIREmrClient] getLabs: ' + e.message); return []; }
    },
    getConditions: function(fhirId) {
        try {
            return this._entries(this._get('Condition?patient=' + fhirId));
        } catch (e) { gs.error('[FHIREmrClient] getConditions: ' + e.message); return []; }
    },
    getAllergies: function(fhirId) {
        try {
            return this._entries(this._get('AllergyIntolerance?patient=' + fhirId));
        } catch (e) { gs.error('[FHIREmrClient] getAllergies: ' + e.message); return []; }
    },
    getMedications: function(fhirId) {
        try {
            return this._entries(this._get('MedicationRequest?patient=' + fhirId + '&_sort=-authoredon&_count=10'));
        } catch (e) { gs.error('[FHIREmrClient] getMedications: ' + e.message); return []; }
    },

    type: 'FHIREmrClient'
};
