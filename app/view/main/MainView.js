Ext.define('StreetEditor.view.main.MainView', {
	extend: 'Ext.container.Container',
	xtype: 'app-main',
	controller: 'main',
	layout: 'hbox',
	width: '100%',
	height: '100%',

	initComponent() {
		const me = this;

		me.items = [
			{
				xtype: 'grid',
				title: 'Города',
				flex: 1,
				reference: 'citiesGrid',
				store: { type: 'cities' },
				selModel: {
					mode: 'SINGLE',
					listeners: {
						select: 'onCitySelect',
						deselect: 'onCityDeselect',
					},
				},
				columns: [
					{ text: 'Город', dataIndex: 'name', flex: 1 },
					{ text: 'Регион', dataIndex: 'region', flex: 1 },
					{ text: 'Население', dataIndex: 'population', flex: 1, align: 'right' },
				],
				dockedItems: [
					{
						xtype: 'toolbar',
						dock: 'top',
						items: [
							me.createFilterField('filterCityName', 'Фильтр по городу...', 'textfield', {
								filterType: 'city',
							}),
							me.createFilterField('filterRegion', 'Регион', 'combobox', {
								displayField: 'region',
								valueField: 'region',
								queryMode: 'local',
								forceSelection: true,
								store: { type: 'cities' },
								filterType: 'city',
							}),
							me.createFilterField('filterPopulation', 'Население ≥', 'numberfield', {
								minValue: 0,
								filterType: 'city',
							}),
						],
					},
					{
						xtype: 'pagingtoolbar',
						dock: 'bottom',
						store: { type: 'cities' },
						displayInfo: true,
					},
				],
			},
			{
				xtype: 'grid',
				title: 'Улицы',
				flex: 3,
				reference: 'streetsGrid',
				store: { type: 'streets' },
				plugins: [
					{
						ptype: 'rowediting',
						pluginId: 'rowEdit',
						clicksToEdit: 2,
						listeners: {
							edit: 'onStreetEdit',
						},
					},
				],
				columns: [
					{
						text: 'Название улицы',
						dataIndex: 'name',
						flex: 1,
						editor: { xtype: 'textfield', allowBlank: false },
					},
					{
						text: 'Ответственная компания',
						dataIndex: 'company',
						flex: 1,
						editor: {
							xtype: 'combobox',
							store: { type: 'companies' },
							displayField: 'name',
							valueField: 'name',
							queryMode: 'local',
							forceSelection: false,
							anyMatch: true,
							allowBlank: false,
						},
					},
					{
						text: 'Количество домов',
						dataIndex: 'houses',
						flex: 1,
						align: 'right',
						editor: { xtype: 'numberfield', allowBlank: false, minValue: 0 },
					},
					{
						text: 'Примерное население',
						flex: 1,
						align: 'right',
						renderer: (value, meta, record) => `~${record.get('houses') * 750}`,
					},
					{
						xtype: 'actioncolumn',
						text: 'Действие',
						width: 50,
						items: [
							{
								iconCls: 'x-fa fa-trash',
								tooltip: 'Удалить',
								handler: 'onDeleteStreet',
							},
						],
					},
				],
				dockedItems: [
					{
						xtype: 'toolbar',
						dock: 'top',
						items: [
							me.createFilterField('filterStreetName', 'Название улицы...', 'textfield'),
							me.createFilterField('filterStreetCompany', 'Компания...', 'combobox', {
								displayField: 'name',
								valueField: 'name',
								queryMode: 'local',
								store: { type: 'companies' },
								forceSelection: false,
								anyMatch: true,
							}),
							me.createFilterField('filterStreetHouses', 'Дома (точно)', 'numberfield', {
								minValue: 0,
							}),
							me.createFilterField('filterStreetPopulationFrom', 'Население от', 'numberfield', {
								minValue: 0,
								listeners: {
									change: 'onPopulationFromChange',
									focus: 'onPopulationFromFocus',
								},
							}),
							me.createFilterField('filterStreetPopulationTo', 'Население до', 'numberfield', {
								minValue: 0,
								listeners: {
									change: 'onPopulationToChange',
									focus: 'onPopulationToFocus',
								},
							}),
							'->',
							{ xtype: 'button', text: 'Добавить улицу', handler: 'onAddStreet' },
						],
					},
					{
						xtype: 'pagingtoolbar',
						dock: 'bottom',
						store: { type: 'streets' },
						displayInfo: true,
					},
				],
			},
		];

		me.callParent(arguments);
	},

	// Создание поля фильтра с кнопкой очистки
	createFilterField(reference, emptyText, xtype, extraConfig) {
		const me = this;
		const filterType = extraConfig?.filterType || 'street';
		const handlerName = filterType === 'city' ? 'applyCityFilters' : 'applyStreetFilters';
		
		// Создаем listeners для поля
		const fieldListeners = {
			change: handlerName,
		};
		
		// Добавляем дополнительные listeners если есть
		if (extraConfig?.listeners) {
			Ext.apply(fieldListeners, extraConfig.listeners);
		}
		
		// Удаляем filterType из extraConfig для создания поля
		const fieldConfig = Ext.apply({}, extraConfig || {});
		delete fieldConfig.filterType;
		delete fieldConfig.listeners;
		
		const config = {
			xtype: 'container',
			layout: 'hbox',
			width: 180,
			margin: '0 5 0 0',
			items: [
				Ext.apply({
					xtype: xtype,
					reference: reference,
					emptyText: emptyText,
					flex: 1,
					listeners: fieldListeners,
				}, fieldConfig),
				{
					xtype: 'button',
					iconCls: 'x-fa fa-times',
					tooltip: 'Очистить',
					width: 24,
					handler: function(btn) {
						const field = btn.up('container').down(xtype);
						if (field) {
							field.setValue('');
							const controller = field.lookupController();
							if (controller && controller[handlerName]) {
								controller[handlerName]();
							}
						}
					},
				},
			],
		};

		return config;
	},
});
