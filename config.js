/* ============================================================
 * config.js  —  HVAC 暖通设计工具 数据驱动配置
 * ------------------------------------------------------------
 * 1) FIELD_PATTERNS : 设计说明模板字段检测/替换 patterns 数组
 * 2) SITE_MAP       : 完整站点地图（首页 → 二级 → 三级 → 四级）
 * 3) CONTACT_INFO   : 联系方式
 *
 * 所有 leaf 节点必须有 type:
 *   - 'tpl'  设计说明模板 TXT（走 检测 → 表单 → 替换 流程）
 *   - 'txt'  专项设计说明 TXT（只展示 + 复制 + 下载）
 *   - 'pdf'  PDF 详图/样本（iframe 内嵌）
 * ============================================================ */
'use strict';

/* ----- 联系方式 ----- */
const CONTACT_INFO = {
  name: '暖通设计助手 - 宋老师',
  phone: '13785962626',
  wechat: '13785962626'
};

/* ----- 字段检测/替换 patterns（v1.2 方案） -----
 * 每个 pattern 必须是三组捕获 (前缀)(数值)(后缀)，并且无 /g flag。
 * 替换时保留前后缀，仅换数值。匹配/替换均为「首处」语义。
 * patterns 顺序敏感：更具体的写法必须排在前面。
 */
const FIELD_PATTERNS = [
  {
    key: 'buildingArea',
    label: '建筑面积',
    unit: '㎡',
    patterns: [
      /(建筑面积为)(\d+(?:\.\d+)?)\s*(㎡|平方米)/,
      /(轴线面积为)(\d+(?:\.\d+)?)\s*(㎡|平方米)/,     // greenhouse
      /(项目总建筑面积[：:])(\d+(?:\.\d+)?)\s*(㎡|平方米)/ // FireAlteration
    ]
  },
  {
    key: 'buildingHeight',
    label: '建筑高度',
    unit: 'm',
    patterns: [
      /(建筑高度为)(\d+(?:\.\d+)?)\s*(m|米)/,
      /(建筑高度)(\d+(?:\.\d+)?)\s*(m|米)/             // FireAlteration "建筑高度45.55m"
    ]
  },
  {
    key: 'floorsAbove',
    label: '地上层数',
    unit: '层',
    patterns: [
      /(地上)(\d+)(层)/,
      /(地上共)(\d+)(层)/                              // FireAlteration "地上共12层"
    ]
  },
  {
    key: 'floorsBelow',
    label: '地下层数',
    unit: '层',
    patterns: [
      /(地下)(\d+)(层)/,
      /(地下共)(\d+)(层)/
    ]
  },
  {
    key: 'totalHeatLoad',
    label: '总热负荷',
    unit: 'kW',
    patterns: [
      /(总?热负荷[：:])(\d+(?:\.\d+)?)\s*([kK][wW])/
    ]
  },
  {
    key: 'heatingArea',
    label: '采暖面积（计算建筑面积）',
    unit: '㎡',
    patterns: [
      /(采暖面积（计算建筑面积）[：:])(\d+(?:\.\d+)?)(㎡|平方米)/
    ]
  },
  {
    key: 'heatIndex',
    label: '热指标',
    unit: 'W/㎡',
    patterns: [
      /(热指标[：:])(\d+(?:\.\d+)?)(W\/㎡)/
    ]
  },
  {
    key: 'totalCoolLoad',
    label: '总冷负荷',
    unit: 'kW',
    patterns: [
      /(总冷负荷[：:])(\d+(?:\.\d+)?)\s*([kK][wW])/,
      /(空调冷负荷[：:])(\d+(?:\.\d+)?)\s*([kK][wW])/  // 医院改造
    ]
  },
  {
    key: 'acArea',
    label: '空调面积（计算建筑面积）',
    unit: '㎡',
    patterns: [
      /(空调面积（计算建筑面积）[：:])(\d+(?:\.\d+)?)(㎡|平方米)/
    ]
  },
  {
    key: 'coolIndex',
    label: '冷指标',
    unit: 'W/㎡',
    patterns: [
      /(空调面积冷指标[：:])(\d+(?:\.\d+)?)(W\/㎡)/,   // 必须先尝试（更具体）
      /(冷指标[：:])(\d+(?:\.\d+)?)(W\/㎡)/
    ]
  }
];

/* ----- 资源根目录 -----
 * 当资源量增大时，可改为 jsDelivr CDN：
 *   https://cdn.jsdelivr.net/gh/songshijie666/HVAC_Design@main/assets/files/
 * 切换时只改 ASSET_BASE，代码与 SITE_MAP 都不动。
 */
const ASSET_BASE = 'assets/files/';

/* ----- 站点地图 -----
 * 节点结构：
 *   { id, name, children:[...] }    分支节点
 *   { id, name, type, file }        叶子节点；file 是相对 ASSET_BASE 的路径
 */
const SITE_MAP = {
  id: 'home',
  name: '首页',
  children: [
    /* ========== 一、设计说明模板 ========== */
    {
      id: 'tpl',
      name: '设计说明模板',
      children: [
        /* --- 住宅 --- */
        {
          id: 'tpl-residence', name: '住宅', children: [
            { id: 'tpl-villa',    name: '别墅',        type: 'tpl', file: 'template/residence/villa.txt' },
            { id: 'tpl-3-11',     name: '3-11层住宅',  type: 'tpl', file: 'template/residence/3-11FloorBuilding.txt' },
            { id: 'tpl-12-18',    name: '12-18层住宅', type: 'tpl', file: 'template/residence/12-18FloorBuilding.txt' },
            { id: 'tpl-19-33',    name: '19-33层住宅', type: 'tpl', file: 'template/residence/19-33FloorBuilding.txt' },
            { id: 'tpl-kinder',   name: '幼儿园',      type: 'tpl', file: 'template/residence/kinder.txt' },
            { id: 'tpl-spb',      name: '配套公建',    type: 'tpl', file: 'template/residence/SupportPublicBuild.txt' },
            { id: 'tpl-store',    name: '便利店',      type: 'tpl', file: 'template/residence/store.txt' },
            { id: 'tpl-garage',   name: '地下车库',    type: 'tpl', file: 'template/residence/UndergroundGarage.txt' }
          ]
        },
        /* --- 公建 --- */
        {
          id: 'tpl-public', name: '公建', children: [
            {
              id: 'tpl-school', name: '学校', children: [
                { id: 'tpl-dorm',     name: '宿舍楼',     type: 'tpl', file: 'template/public/school/DormitoryBuilding.txt' },
                { id: 'tpl-teach',    name: '教学楼',     type: 'tpl', file: 'template/public/school/TeachingBuilding.txt' },
                { id: 'tpl-schc',     name: '学校综合楼', type: 'tpl', file: 'template/public/school/SchoolComplex.txt' },
                { id: 'tpl-lab',      name: '实验楼',     type: 'tpl', file: 'template/public/school/LaboratoryBuilding.txt' },
                { id: 'tpl-logis',    name: '后勤服务楼', type: 'tpl', file: 'template/public/school/LogisticsBuilding.txt' },
                { id: 'tpl-grand',    name: '看台',       type: 'tpl', file: 'template/public/school/grandstand.txt' }
              ]
            },
            {
              id: 'tpl-hospital', name: '医院', children: [
                { id: 'tpl-out',      name: '门诊楼',         type: 'tpl', file: 'template/public/hospital/OutpatientBuilding.txt' },
                { id: 'tpl-emer',     name: '急诊楼',         type: 'tpl', file: 'template/public/hospital/EmergencyBuilding.txt' },
                { id: 'tpl-in',       name: '住院楼',         type: 'tpl', file: 'template/public/hospital/InpatientBuilding.txt' },
                { id: 'tpl-hosc',     name: '医院综合楼',     type: 'tpl', file: 'template/public/hospital/HospitalComplex.txt' },
                { id: 'tpl-rehab',    name: '康复楼',         type: 'tpl', file: 'template/public/hospital/RehabBuilding.txt' },
                { id: 'tpl-tech',     name: '医技楼',         type: 'tpl', file: 'template/public/hospital/TechnicalBuilding.txt' },
                { id: 'tpl-inf',      name: '传染病医院',     type: 'tpl', file: 'template/public/hospital/InfectionHospital.txt' },
                { id: 'tpl-hosp-ren', name: '医院改造项目',   type: 'tpl', file: 'template/public/hospital/HospitalRenovationProject.txt' }
              ]
            },
            {
              id: 'tpl-office', name: '办公', children: [
                { id: 'tpl-low-off',  name: '多层办公楼', type: 'tpl', file: 'template/public/office/LowRiseOfficeBuilding.txt' },
                { id: 'tpl-high-off', name: '高层办公楼', type: 'tpl', file: 'template/public/office/HighRiseOfficeBuilding.txt' }
              ]
            },
            {
              id: 'tpl-commercial', name: '商业', children: [
                { id: 'tpl-co',       name: '商业网点', type: 'tpl', file: 'template/public/commercial/CommercialOutlets.txt' },
                { id: 'tpl-hotel',    name: '酒店',     type: 'tpl', file: 'template/public/commercial/hotel.txt' },
                { id: 'tpl-guest',    name: '宾馆',     type: 'tpl', file: 'template/public/commercial/guesthouse.txt' },
                { id: 'tpl-tour',     name: '游客中心', type: 'tpl', file: 'template/public/commercial/TouristCenter.txt' },
                { id: 'tpl-fa',       name: '消防改造', type: 'tpl', file: 'template/public/commercial/FireAlteration.txt' },
                { id: 'tpl-mall',     name: '商场',     type: 'tpl', file: 'template/public/commercial/mall.txt' }
              ]
            },
            {
              id: 'tpl-aged', name: '养老', children: [
                { id: 'tpl-nursing',  name: '养老院',   type: 'tpl', file: 'template/public/aged_care/NursingHome.txt' },
                { id: 'tpl-elder',    name: '养老公寓', type: 'tpl', file: 'template/public/aged_care/ElderlyApartment.txt' }
              ]
            }
          ]
        },
        /* --- 工业 --- */
        {
          id: 'tpl-industrial', name: '工业', children: [
            {
              id: 'tpl-factory', name: '厂房', children: [
                { id: 'tpl-fa-a', name: '甲类厂房', type: 'tpl', file: 'template/industrial/factory/class_a_factory_building.txt' },
                { id: 'tpl-fa-b', name: '乙类厂房', type: 'tpl', file: 'template/industrial/factory/class_b_factory_building.txt' },
                { id: 'tpl-fa-c', name: '丙类厂房', type: 'tpl', file: 'template/industrial/factory/class_c_factory_building.txt' },
                { id: 'tpl-fa-d', name: '丁类厂房', type: 'tpl', file: 'template/industrial/factory/class_d_factory_building.txt' },
                { id: 'tpl-fa-e', name: '戊类厂房', type: 'tpl', file: 'template/industrial/factory/class_e_factory_building.txt' }
              ]
            },
            {
              id: 'tpl-warehouse', name: '库房', children: [
                { id: 'tpl-wh-a', name: '甲类库房', type: 'tpl', file: 'template/industrial/warehouse/class_a_warehouse.txt' },
                { id: 'tpl-wh-b', name: '乙类库房', type: 'tpl', file: 'template/industrial/warehouse/class_b_warehouse.txt' },
                { id: 'tpl-wh-c', name: '丙类库房', type: 'tpl', file: 'template/industrial/warehouse/class_c_warehouse.txt' },
                { id: 'tpl-wh-d', name: '丁类库房', type: 'tpl', file: 'template/industrial/warehouse/class_d_warehouse.txt' },
                { id: 'tpl-wh-e', name: '戊类库房', type: 'tpl', file: 'template/industrial/warehouse/class_e_warehouse.txt' }
              ]
            },
            {
              id: 'tpl-grain', name: '粮库', children: [
                { id: 'tpl-gn-1', name: '平房仓',           type: 'tpl', file: 'template/industrial/grain_depot/barn_shed.txt' },
                { id: 'tpl-gn-2', name: '干粮发放清理塔',   type: 'tpl', file: 'template/industrial/grain_depot/grain_cleaning_tower.txt' },
                { id: 'tpl-gn-3', name: '湿粮发放清理塔',   type: 'tpl', file: 'template/industrial/grain_depot/wet_grain_tower.txt' }
              ]
            },
            { id: 'tpl-sub',    name: '变电所',   type: 'tpl', file: 'template/industrial/substation.txt' },
            { id: 'tpl-green',  name: '温室大棚', type: 'tpl', file: 'template/industrial/greenhouse.txt' }
          ]
        },
        /* --- 其他 --- */
        {
          id: 'tpl-other', name: '其他', children: [
            { id: 'tpl-guard',    name: '门卫',       type: 'tpl', file: 'template/other/guard_room.txt' },
            { id: 'tpl-toilet',   name: '厕所',       type: 'tpl', file: 'template/other/toilet.txt' },
            { id: 'tpl-ts',       name: '变电站',     type: 'tpl', file: 'template/other/transformer_substation.txt' },
            { id: 'tpl-waste',    name: '垃圾转运站', type: 'tpl', file: 'template/other/waste_transfer_station.txt' },
            { id: 'tpl-pump',     name: '泵房',       type: 'tpl', file: 'template/other/pump_house.txt' },
            { id: 'tpl-hex',      name: '换热站',     type: 'tpl', file: 'template/other/heat_exchange_station.txt' },
            { id: 'tpl-cant',     name: '食堂',       type: 'tpl', file: 'template/other/canteen.txt' },
            { id: 'tpl-pipe',     name: '室外管网',   type: 'tpl', file: 'template/other/outdoor_heat_pipeline_network.txt' }
          ]
        }
      ]
    },

    /* ========== 二、专项设计说明 ========== */
    {
      id: 'spec',
      name: '专项设计说明',
      children: [
        {
          id: 'spec-heating', name: '供暖系统', children: [
            { id: 'sp-eheat',  name: '蓄热式电供暖散热器',     type: 'txt', file: 'special/heating_system/storage_electric_heater.txt' },
            { id: 'sp-rfh',    name: '地板辐射供暖',           type: 'txt', file: 'special/heating_system/radiant_floor_heating.txt' },
            { id: 'sp-dfrh',   name: '干式工法地板辐射供暖',   type: 'txt', file: 'special/heating_system/dry_floor_radiant_heating.txt' },
            { id: 'sp-rad',    name: '散热器供暖',             type: 'txt', file: 'special/heating_system/radiator_heating.txt' },
            { id: 'sp-cfh',    name: '碳纤维电热地面辐射供暖', type: 'txt', file: 'special/heating_system/carbon_fiber_electric_floor_radiant_heating.txt' },
            { id: 'sp-frpr',   name: '地板辐射+散热器供暖',    type: 'txt', file: 'special/heating_system/floor_radiant_plus_radiator.txt' }
          ]
        },
        {
          id: 'spec-ac', name: '空调系统', children: [
            { id: 'sp-vrf',    name: '多联机空调系统',         type: 'txt', file: 'special/ac_system/vrf_air_conditioning.txt' },
            { id: 'sp-fc',     name: '风机盘管+新风空调系统',  type: 'txt', file: 'special/ac_system/fan_coil_fresh_air_system.txt' },
            { id: 'sp-cth',    name: '恒温恒湿空调系统',       type: 'txt', file: 'special/ac_system/constant_temp_humidity_ac.txt' }
          ]
        },
        {
          id: 'spec-prev', name: '防烟系统', children: [
            { id: 'sp-nsp',    name: '自然防烟系统',           type: 'txt', file: 'special/smoke_prevention/natural_smoke_prevention.txt' },
            { id: 'sp-msp',    name: '机械防烟系统',           type: 'txt', file: 'special/smoke_prevention/mechanical_smoke_prevention.txt' }
          ]
        },
        {
          id: 'spec-exh', name: '排烟系统', children: [
            { id: 'sp-nse',    name: '自然排烟系统',           type: 'txt', file: 'special/smoke_exhaust/natural_smoke_exhaust.txt' },
            { id: 'sp-mse',    name: '机械排烟系统',           type: 'txt', file: 'special/smoke_exhaust/mechanical_smoke_exhaust.txt' }
          ]
        },
        {
          id: 'spec-source', name: '冷热源', children: [
            { id: 'sp-ghp',    name: '地源热泵',               type: 'txt', file: 'special/cold_heat_source/geothermal_heat_pump.txt' },
            { id: 'sp-ashp',   name: '空气源热泵',             type: 'txt', file: 'special/cold_heat_source/air_source_heat_pump.txt' },
            { id: 'sp-gwb',    name: '燃气壁挂炉',             type: 'txt', file: 'special/cold_heat_source/gas_wall_hung_boiler.txt' }
          ]
        },
        {
          id: 'spec-cd', name: '人防', children: [
            { id: 'sp-cda',    name: '甲类二等人员掩蔽所',     type: 'txt', file: 'special/civil_defense/class_a_grade_2_person_shelter.txt' },
            { id: 'sp-cdb',    name: '乙类二等人员掩蔽所',     type: 'txt', file: 'special/civil_defense/class_b_grade_2_person_shelter.txt' },
            { id: 'sp-mat',    name: '物资库',                 type: 'txt', file: 'special/civil_defense/material_storage.txt' },
            { id: 'sp-dgr',    name: '柴油发电机房',           type: 'txt', file: 'special/civil_defense/diesel_generator_room.txt' },
            { id: 'sp-emer',   name: '应急避难场所',           type: 'txt', file: 'special/civil_defense/emergency_shelter.txt' }
          ]
        }
      ]
    },

    /* ========== 三、暖通详图 ========== */
    {
      id: 'detail',
      name: '暖通详图',
      children: [
        {
          id: 'det-heat', name: '供暖系统', children: [
            { id: 'dt-he',   name: '热力入口',    type: 'pdf', file: 'detail/heat_sys/heat_entrance.pdf' },
            { id: 'dt-rad',  name: '散热器',      type: 'pdf', file: 'detail/heat_sys/radiator.pdf' },
            { id: 'dt-fh1',  name: '地板供暖-1',  type: 'pdf', file: 'detail/heat_sys/floor_heating-1.pdf' },
            { id: 'dt-fh2',  name: '地板供暖-2',  type: 'pdf', file: 'detail/heat_sys/floor_heating-2.pdf' }
          ]
        },
        {
          id: 'det-ac', name: '空调系统', children: [
            { id: 'dt-fc',   name: '风机盘管',    type: 'pdf', file: 'detail/air_conditioning_system/fan_coil.pdf' },
            { id: 'dt-au1',  name: '空调机组-1',  type: 'pdf', file: 'detail/air_conditioning_system/ac_unit-1.pdf' },
            { id: 'dt-au2',  name: '空调机组-2',  type: 'pdf', file: 'detail/air_conditioning_system/ac_unit-2.pdf' },
            { id: 'dt-ca1',  name: '净化空调-1',  type: 'pdf', file: 'detail/air_conditioning_system/clean_ac-1.pdf' },
            { id: 'dt-ca2',  name: '净化空调-2',  type: 'pdf', file: 'detail/air_conditioning_system/clean_ac-2.pdf' },
            { id: 'dt-ca3',  name: '净化空调-3',  type: 'pdf', file: 'detail/air_conditioning_system/clean_ac-3.pdf' },
            { id: 'dt-ca4',  name: '净化空调-4',  type: 'pdf', file: 'detail/air_conditioning_system/clean_ac-4.pdf' }
          ]
        },
        {
          id: 'det-vent', name: '通风系统', children: [
            { id: 'dt-gv',   name: '地下车库通风', type: 'pdf', file: 'detail/vent_sys/garage_ventilation.pdf' },
            { id: 'dt-di1',  name: '风管安装-1',   type: 'pdf', file: 'detail/vent_sys/duct_installation-1.pdf' },
            { id: 'dt-di2',  name: '风管安装-2',   type: 'pdf', file: 'detail/vent_sys/duct_installation-2.pdf' },
            { id: 'dt-di3',  name: '风管安装-3',   type: 'pdf', file: 'detail/vent_sys/duct_installation-3.pdf' },
            { id: 'dt-fo1',  name: '风机风口-1',   type: 'pdf', file: 'detail/vent_sys/fan_outlet-1.pdf' },
            { id: 'dt-fo2',  name: '风机风口-2',   type: 'pdf', file: 'detail/vent_sys/fan_outlet-2.pdf' },
            { id: 'dt-fo3',  name: '风机风口-3',   type: 'pdf', file: 'detail/vent_sys/fan_outlet-3.pdf' },
            { id: 'dt-gn1',  name: '粮库通风-1',   type: 'pdf', file: 'detail/vent_sys/grain_ventilation-1.pdf' },
            { id: 'dt-gn2',  name: '粮库通风-2',   type: 'pdf', file: 'detail/vent_sys/grain_ventilation-2.pdf' },
            { id: 'dt-gn3',  name: '粮库通风-3',   type: 'pdf', file: 'detail/vent_sys/grain_ventilation-3.pdf' },
            { id: 'dt-gn4',  name: '粮库通风-4',   type: 'pdf', file: 'detail/vent_sys/grain_ventilation-4.pdf' },
            { id: 'dt-gn5',  name: '粮库通风-5',   type: 'pdf', file: 'detail/vent_sys/grain_ventilation-5.pdf' },
            { id: 'dt-gn6',  name: '粮库通风-6',   type: 'pdf', file: 'detail/vent_sys/grain_ventilation-6.pdf' },
            { id: 'dt-gn7',  name: '粮库通风-7',   type: 'pdf', file: 'detail/vent_sys/grain_ventilation-7.pdf' }
          ]
        },
        {
          id: 'det-cd', name: '人防工程', children: [
            { id: 'dt-ps1',  name: '二等人员掩蔽所-1', type: 'pdf', file: 'detail/air_defense/personnel_shelter_class2-1.pdf' },
            { id: 'dt-ps2',  name: '二等人员掩蔽所-2', type: 'pdf', file: 'detail/air_defense/personnel_shelter_class2-2.pdf' },
            { id: 'dt-dg',   name: '柴油发电机房',     type: 'pdf', file: 'detail/air_defense/diesel_generator_room.pdf' }
          ]
        },
        {
          id: 'det-special', name: '设计专篇', children: [
            { id: 'dt-gb1',  name: '绿建专篇-1',     type: 'pdf', file: 'detail/design_special/green_building_chapter-1.pdf' },
            { id: 'dt-gb2',  name: '绿建专篇-2',     type: 'pdf', file: 'detail/design_special/green_building_chapter-2.pdf' },
            { id: 'dt-gb3',  name: '绿建专篇-3',     type: 'pdf', file: 'detail/design_special/green_building_chapter-3.pdf' },
            { id: 'dt-pb1',  name: '装配式专篇-1',   type: 'pdf', file: 'detail/design_special/prefab_building_chapter-1.pdf' },
            { id: 'dt-pb2',  name: '装配式专篇-2',   type: 'pdf', file: 'detail/design_special/prefab_building_chapter-2.pdf' },
            { id: 'dt-sc1',  name: '抗震专篇-1',     type: 'pdf', file: 'detail/design_special/seismic_chapter-1.pdf' },
            { id: 'dt-sc2',  name: '抗震专篇-2',     type: 'pdf', file: 'detail/design_special/seismic_chapter-2.pdf' },
            { id: 'dt-sc3',  name: '抗震专篇-3',     type: 'pdf', file: 'detail/design_special/seismic_chapter-3.pdf' },
            { id: 'dt-sc4',  name: '抗震专篇-4',     type: 'pdf', file: 'detail/design_special/seismic_chapter-4.pdf' },
            { id: 'dt-sc5',  name: '抗震专篇-5',     type: 'pdf', file: 'detail/design_special/seismic_chapter-5.pdf' }
          ]
        },
        {
          id: 'det-other', name: '其他详图', children: [
            { id: 'dt-cat',  name: '图纸目录',  type: 'pdf', file: 'detail/other_details/drawing_catalog.pdf' },
            { id: 'dt-out',  name: '室外参数',  type: 'pdf', file: 'detail/other_details/outdoor_params.pdf' },
            { id: 'dt-in',   name: '室内参数',  type: 'pdf', file: 'detail/other_details/indoor_params.pdf' },
            { id: 'dt-dev',  name: '设备表等',  type: 'pdf', file: 'detail/other_details/device_list.pdf' },
            { id: 'dt-lg1',  name: '图例-1',    type: 'pdf', file: 'detail/other_details/legend-1.pdf' },
            { id: 'dt-lg2',  name: '图例-2',    type: 'pdf', file: 'detail/other_details/legend-2.pdf' },
            { id: 'dt-lg3',  name: '图例-3',    type: 'pdf', file: 'detail/other_details/legend-3.pdf' },
            { id: 'dt-lg4',  name: '图例-4',    type: 'pdf', file: 'detail/other_details/legend-4.pdf' }
          ]
        }
      ]
    },

    /* ========== 四、产品样本 ========== */
    {
      id: 'prod',
      name: '产品样本',
      children: [
        { id: 'pr-pump',  name: '水泵',       type: 'pdf', file: 'prod_sample/01.pdf' },
        { id: 'pr-fan',   name: '风机',       type: 'pdf', file: 'prod_sample/02.pdf' },
        { id: 'pr-tank',  name: '水箱',       type: 'pdf', file: 'prod_sample/03.pdf' },
        { id: 'pr-rad',   name: '散热器',     type: 'pdf', file: 'prod_sample/04.pdf' },
        { id: 'pr-floor', name: '地板供暖',   type: 'pdf', file: 'prod_sample/05.pdf' },
        { id: 'pr-fc',    name: '风机盘管',   type: 'pdf', file: 'prod_sample/06.pdf' },
        { id: 'pr-vrf',   name: '多联机',     type: 'pdf', file: 'prod_sample/07.pdf' },
        { id: 'pr-ashp',  name: '空气源热泵', type: 'pdf', file: 'prod_sample/08.pdf' },
        { id: 'pr-ghp',   name: '地源热泵',   type: 'pdf', file: 'prod_sample/09.pdf' },
        { id: 'pr-seis',  name: '抗震支架',   type: 'pdf', file: 'prod_sample/10.pdf' },
        { id: 'pr-chil',  name: '冷水机组',   type: 'pdf', file: 'prod_sample/11.pdf' },
        { id: 'pr-au',    name: '空调机组',   type: 'pdf', file: 'prod_sample/12.pdf' }
      ]
    }
  ]
};

/* 把以上配置导出到 window 全局 */
window.HVAC_CONFIG = {
  CONTACT_INFO,
  FIELD_PATTERNS,
  ASSET_BASE,
  SITE_MAP
};
