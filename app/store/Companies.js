Ext.define('StreetEditor.store.Companies', {
	extend: 'Ext.data.Store',
	alias: 'store.companies',
	model: 'StreetEditor.model.Company',
	autoLoad: true,
	proxy: {
		type: 'memory',
		data: [
			{ name: 'УК Центр' },
			{ name: 'УК Север' },
			{ name: 'УК Юг' },
			{ name: 'УК Восток' },
			{ name: 'УК Запад' },
		],
	},
});
