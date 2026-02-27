Ext.define('StreetEditor.view.street.AddStreetWindowController', {
	extend: 'Ext.app.ViewController',
	alias: 'controller.addstreetwindow',

	init() {
		const me = this;
		me.filteredCompaniesStore = null;
		me.filteredCitiesStore = null;
	},

	// При показе окна инициализируем фильтрованные store
	onWindowShow() {
		const me = this;
		const companiesStore = Ext.data.StoreManager.lookup('companies');
		const citiesStore = Ext.data.StoreManager.lookup('cities');

		// Создаём фильтрованные копии store для combobox
		me.filteredCompaniesStore = Ext.create('Ext.data.Store', {
			model: 'StreetEditor.model.Company',
			proxy: {
				type: 'memory',
				data: companiesStore ? companiesStore.getData().items.map(item => item.data) : [],
			},
			autoLoad: true,
		});

		me.filteredCitiesStore = Ext.create('Ext.data.Store', {
			model: 'StreetEditor.model.City',
			proxy: {
				type: 'memory',
				data: citiesStore ? citiesStore.getData().items.map(item => item.data) : [],
			},
			autoLoad: true,
		});

		// Применяем store к combobox
		const companyField = me.lookupReference('form').down('[name=company]');
		const cityField = me.lookupReference('form').down('[name=cityId]');

		if (companyField) {
			companyField.setStore(me.filteredCompaniesStore);
		}
		if (cityField) {
			cityField.setStore(me.filteredCitiesStore);
		}
	},

	// Обработка изменения поля компании — фильтрация списка
	onCompanyChange(field) {
		const me = this;
		const value = field.getValue();

		if (!me.filteredCompaniesStore) return;

		if (value && value.length > 0) {
			me.filteredCompaniesStore.filter('name', value);
		} else {
			me.filteredCompaniesStore.clearFilter();
		}
	},

	// При фокусе на поле компании — показываем весь список
	onCompanyFocus(field) {
		const me = this;
		if (me.filteredCompaniesStore) {
			me.filteredCompaniesStore.clearFilter();
		}
	},

	// Обработка изменения поля города — фильтрация списка
	onCityChange(field) {
		const me = this;
		const value = field.getValue();

		if (!me.filteredCitiesStore) return;

		if (value && value.length > 0) {
			me.filteredCitiesStore.filterBy(record => {
				const name = record.get('name');
				return name.toLowerCase().includes(value.toLowerCase());
			});
		} else {
			me.filteredCitiesStore.clearFilter();
		}
	},

	// При фокусе на поле города — показываем весь список
	onCityFocus(field) {
		const me = this;
		if (me.filteredCitiesStore) {
			me.filteredCitiesStore.clearFilter();
		}
	},
});
