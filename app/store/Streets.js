Ext.define('StreetEditor.store.Streets', {
	extend: 'Ext.data.Store',
	alias: 'store.streets',
	model: 'StreetEditor.model.Street',
	autoLoad: true,
	pageSize: 5,
	proxy: {
		type: 'memory',
		enablePaging: true,
		data: [
			{ id: 1, name: 'Ленина', company: 'УК Центр', houses: 15, cityId: 1 },
			{ id: 2, name: 'Советская', company: 'УК Север', houses: 22, cityId: 1 },
			{ id: 3, name: 'Пушкина', company: 'УК Юг', houses: 8, cityId: 2 },
			{ id: 4, name: 'Гагарина', company: 'УК Восток', houses: 30, cityId: 2 },
			{ id: 5, name: 'Мира', company: 'УК Центр', houses: 12, cityId: 3 },
			{ id: 6, name: 'Кирова', company: 'УК Запад', houses: 18, cityId: 4 },
			{ id: 7, name: 'Карла Маркса', company: 'УК Север', houses: 25, cityId: 5 },
			{ id: 8, name: 'Энгельса', company: 'УК Центр', houses: 10, cityId: 5 },
		],
	},
})
