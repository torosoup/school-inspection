import React from 'react'

const BASE_URL = "https://research.im.dhis2.org/in5320g11"
// version	"2.42.6" Last checked 21/10/26 on https://research.im.dhis2.org/in5320g11/api/system/info

const query = {
    schools: {
        resource: 'organisationUnits',
        params: { fields: ['id', 'displayName', 'geometry'], pageSize: 50 },
    },
}