Ext.define('StreetEditor.model.City', {
	extend: 'Ext.data.Model',
	idProperty: 'id',
	fields: [
		{ name: 'id', type: 'int' },
		{ name: 'name', type: 'string' },
		{ name: 'region', type: 'string' },
		{ name: 'population', type: 'int' },
	],
})
