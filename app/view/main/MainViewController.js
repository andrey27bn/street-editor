Ext.define('StreetEditor.view.main.MainViewController', {
	extend: 'Ext.app.ViewController',
	alias: 'controller.main',

	init() {
		const me = this;

		// Сохраняем ссылки на store
		const view = me.getView();
		me.citiesStore = view.lookupReference('citiesGrid')?.getStore();
		me.streetsStore = view.lookupReference('streetsGrid')?.getStore();
		me.companiesStore = Ext.data.StoreManager.lookup('companies');

		// Первоначальное заполнение списка компаний из улиц
		me.refreshCompaniesStore();

		// Слушаем изменения в streets для обновления компаний
		if (me.streetsStore) {
			me.streetsStore.on('datachanged', me.refreshCompaniesStore, me);
			me.streetsStore.on('update', me.refreshCompaniesStore, me);
		}

		// Для региона в фильтре городов – отдельный store уникальных регионов
		if (me.citiesStore) {
			me.citiesStore.on('load', me.updateRegionFilterStore, me);
			me.citiesStore.on('datachanged', me.updateRegionFilterStore, me);
		}
		me.updateRegionFilterStore();
	},

	// Обновление списка компаний на основе улиц
	refreshCompaniesStore() {
		const me = this;
		if (!me.streetsStore || !me.companiesStore) return;

		const companies = [];
		me.streetsStore.each(record => {
			const company = record.get('company');
			if (company && !Ext.Array.contains(companies, company)) {
				companies.push(company);
			}
		});
		companies.sort();
		me.companiesStore.loadData(companies.map(name => ({ name })));
	},

	// Обновление списка регионов для фильтра
	updateRegionFilterStore() {
		const me = this;
		if (!me.citiesStore) return;

		const regionField = me.lookupReference('filterRegion');
		if (!regionField) return;

		const regions = [];
		me.citiesStore.each(record => {
			const region = record.get('region');
			if (region && !Ext.Array.contains(regions, region)) {
				regions.push(region);
			}
		});
		regions.sort();
		regionField.setStore(
			Ext.create('Ext.data.Store', {
				fields: ['region'],
				data: regions.map(r => ({ region: r })),
			}),
		);
	},

	// Применить фильтры к городам
	applyCityFilters() {
		const me = this;
		const grid = me.lookupReference('citiesGrid');
		const store = grid.getStore();
		const nameField = me.lookupReference('filterCityName');
		const regionField = me.lookupReference('filterRegion');
		const populationField = me.lookupReference('filterPopulation');
		
		const name = nameField?.getValue();
		const region = regionField?.getValue();
		const population = populationField?.getValue();

		store.clearFilter();
		store.filter(record => {
			if (name && !record.get('name').toLowerCase().includes(name.toLowerCase())) return false;
			if (region && record.get('region') !== region) return false;
			if (population && record.get('population') < population) return false;
			return true;
		});
	},

	// Применить фильтры к улицам
	applyStreetFilters() {
		const me = this;
		const grid = me.lookupReference('streetsGrid');
		const store = grid.getStore();
		const nameField = me.lookupReference('filterStreetName');
		const companyField = me.lookupReference('filterStreetCompany');
		const housesField = me.lookupReference('filterStreetHouses');
		const popFromField = me.lookupReference('filterStreetPopulationFrom');
		const popToField = me.lookupReference('filterStreetPopulationTo');
		const selectedCityId = me.getSelectedCityId();

		const name = nameField?.getValue();
		const company = companyField?.getValue();
		const houses = housesField?.getValue();
		const popFrom = popFromField?.getValue();
		const popTo = popToField?.getValue();

		store.clearFilter();
		store.filter(record => {
			// Фильтр по городу (выбранный город)
			if (selectedCityId && record.get('cityId') !== selectedCityId) return false;

			// Название улицы
			if (name && !record.get('name').toLowerCase().includes(name.toLowerCase())) return false;

			// Компания
			if (company && !record.get('company').toLowerCase().includes(company.toLowerCase())) return false;

			// Количество домов (точное совпадение)
			if (houses !== null && houses !== '' && record.get('houses') !== houses) return false;

			// Население (расчётное)
			const pop = record.get('houses') * 750;
			if (popFrom !== null && popFrom !== '' && pop < popFrom) return false;
			if (popTo !== null && popTo !== '' && pop > popTo) return false;

			return true;
		});
	},

	// Выбор города
	onCitySelect(selModel, record) {
		this.selectedCityId = record.getId();
		this.applyStreetFilters();
	},

	// Снятие выбора города
	onCityDeselect() {
		this.selectedCityId = null;
		this.applyStreetFilters();
	},

	getSelectedCityId() {
		return this.selectedCityId;
	},

	// Редактирование улицы: подтверждение изменений
	onStreetEdit(editor, context) {
		const me = this;
		const record = context.record;
		const grid = context.grid;

		Ext.Msg.confirm('Подтверждение', 'Сохранить изменения?', btn => {
			if (btn === 'no') {
				record.reject();
				grid.getView().refresh();
			} else {
				record.commit();
				me.refreshCompaniesStore();
			}
		});
	},

	// Удаление улицы
	onDeleteStreet(grid, rowIndex) {
		const me = this;
		const store = grid.getStore();
		const record = store.getAt(rowIndex);

		if (!record) return;

		Ext.Msg.confirm('Удаление', 'Удалить улицу?', btn => {
			if (btn === 'yes') {
				store.remove(record);
				me.refreshCompaniesStore();
			}
		});
	},

	// Открыть окно добавления улицы
	onAddStreet() {
		const me = this;
		const win = Ext.create('StreetEditor.view.street.AddStreetWindow');
		win.viewController = me;
		win.show();
	},

	// Сохранить новую улицу (вызывается из окна)
	addStreet(values) {
		const me = this;
		const streetsStore = me.streetsStore;

		// Проверка на дубликат названия
		const duplicate = streetsStore.findRecord('name', values.name);
		if (duplicate) {
			Ext.Msg.alert('Ошибка', 'Улица с таким названием уже существует');
			return;
		}

		let maxId = 0;
		streetsStore.each(r => {
			maxId = Math.max(maxId, r.getId());
		});
		values.id = maxId + 1;
		streetsStore.add(values);
		me.refreshCompaniesStore();
	},

	// Обработка изменения поля "Население от"
	onPopulationFromChange(field) {
		const me = this;
		const toField = me.lookupReference('filterStreetPopulationTo');
		
		if (field.getValue() !== null && field.getValue() !== '') {
			if (toField.getValue() === null || toField.getValue() === '') {
				toField.setDisabled(true);
			}
		} else {
			toField.setDisabled(false);
		}
		me.applyStreetFilters();
	},

	// Обработка изменения поля "Население до"
	onPopulationToChange(field) {
		const me = this;
		const fromField = me.lookupReference('filterStreetPopulationFrom');
		
		if (field.getValue() !== null && field.getValue() !== '') {
			if (fromField.getValue() === null || fromField.getValue() === '') {
				fromField.setDisabled(true);
			}
		} else {
			fromField.setDisabled(false);
		}
		me.applyStreetFilters();
	},

	// При фокусе на поле "Население от" — разблокируем оба поля
	onPopulationFromFocus(field) {
		const toField = this.lookupReference('filterStreetPopulationTo');
		toField.setDisabled(false);
	},

	// При фокусе на поле "Население до" — разблокируем оба поля
	onPopulationToFocus(field) {
		const fromField = this.lookupReference('filterStreetPopulationFrom');
		fromField.setDisabled(false);
	},
});
