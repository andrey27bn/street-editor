Ext.define('StreetEditor.store.Cities', {
	extend: 'Ext.data.Store',
	alias: 'store.cities',
	model: 'StreetEditor.model.City',
	autoLoad: true,
	pageSize: 5,
	proxy: {
		type: 'memory',
		enablePaging: true,
		data: [
			{ id: 1, name: 'Москва', region: 'Центральный', population: 12678079 },
			{ id: 2, name: 'Санкт-Петербург', region: 'Северо-Западный', population: 5398064 },
			{ id: 3, name: 'Новосибирск', region: 'Сибирский', population: 1625631 },
			{ id: 4, name: 'Екатеринбург', region: 'Уральский', population: 1493749 },
			{ id: 5, name: 'Казань', region: 'Приволжский', population: 1257391 },
		],
	},
})
