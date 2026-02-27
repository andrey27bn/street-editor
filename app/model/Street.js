Ext.define('StreetEditor.model.Street', {
	extend: 'Ext.data.Model',
	idProperty: 'id',
	fields: [
		{ name: 'id', type: 'int' },
		{ name: 'name', type: 'string' },
		{ name: 'company', type: 'string' },
		{ name: 'houses', type: 'int' },
		{ name: 'cityId', type: 'int' },
	],
})
