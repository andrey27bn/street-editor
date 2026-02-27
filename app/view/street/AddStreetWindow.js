Ext.define('StreetEditor.view.street.AddStreetWindow', {
	extend: 'Ext.window.Window',
	xtype: 'addstreetwindow',
	title: 'Добавить улицу',
	width: 400,
	modal: true,
	layout: 'fit',
	controller: 'addstreetwindow',

	listeners: {
		show: 'onWindowShow',
	},

	items: [{
		xtype: 'form',
		reference: 'form',
		bodyPadding: 10,
		defaults: {
			anchor: '100%',
			labelWidth: 120,
			allowBlank: false,
			msgTarget: 'side',
		},
		items: [
			{
				xtype: 'textfield',
				name: 'name',
				fieldLabel: 'Название',
				minLength: 5,
				maxLength: 100,
				emptyText: 'Введите название (от 5 символов)',
			},
			{
				xtype: 'combobox',
				name: 'company',
				fieldLabel: 'Компания',
				displayField: 'name',
				valueField: 'name',
				queryMode: 'local',
				forceSelection: false,
				anyMatch: true,
				allowBlank: false,
				emptyText: 'Введите или выберите компанию',
			},
			{
				xtype: 'numberfield',
				name: 'houses',
				fieldLabel: 'Дома',
				minValue: 1,
				allowBlank: false,
				emptyText: 'Введите количество домов',
			},
			{
				xtype: 'combobox',
				name: 'cityId',
				fieldLabel: 'Город',
				displayField: 'name',
				valueField: 'id',
				queryMode: 'local',
				forceSelection: false,
				allowBlank: false,
				emptyText: 'Введите или выберите город',
			},
		],
	}],

	buttons: [
		{
			text: 'Создать',
			formBind: true,
			handler(btn) {
				const win = btn.up('window');
				const form = win.lookupReference('form').getForm();
				if (form.isValid()) {
					const values = form.getValues();
					values.cityId = parseInt(values.cityId, 10);
					values.houses = parseInt(values.houses, 10);
					win.viewController.addStreet(values);
					win.close();
				}
			},
		},
		{
			text: 'Закрыть',
			handler(btn) {
				btn.up('window').close();
			},
		},
	],
});
