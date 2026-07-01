import React, { useState } from 'react';
import { Search, Wheat, Leaf, Compass, Apple, Sprout, Star, Flame } from 'lucide-react';

const CROP_CATEGORIES = [
  {
    id: 'food',
    name: 'ආහාර බෝග',
    englishName: 'Food Crops',
    description: 'ශ්‍රී ලංකාවේ දෛනික පරිභෝජනය සඳහා වගා කරන ප්‍රධාන පිෂ්ඨය සහ ප්‍රෝටීන බහුල බෝග.',
    icon: Wheat,
    color: 'from-amber-500 to-orange-600',
    borderColor: 'border-amber-100',
    bgColor: 'bg-amber-50/50',
    textColor: 'text-amber-700',
    subcategories: [
      {
        name: 'ප්‍රධාන ආහාර බෝග',
        crops: [
          { name: 'වී (Rice/Paddy)', note: 'ශ්‍රී ලංකාවේ ප්‍රධාන ආහාර බෝගය වන අතර එය මුළු රටේම ව්‍යාප්තව පවතී.', featured: true },
          { name: 'ඉරිඟු (Maize)', note: 'බහුවිධ කාර්මික සහ ආහාරමය අවශ්‍යතා සඳහා ප්‍රධාන වශයෙන් වගා කෙරේ.' },
          { name: 'කුරක්කන් (Finger Millet)', note: 'පෝෂණ ගුණයෙන් ඉහළ සාම්ප්‍රදායික ධාන්‍ය බෝගයකි.' },
          { name: 'මුං ඇට (Green Gram)', note: 'ප්‍රෝටීන බහුල, කෙටි කාලීන රනිල බෝගයකි.' },
          { name: 'කවුපි (Cowpea)', note: 'ප්‍රසන්න රසයකින් යුතු ක්‍ෂණික ආහාරයට කදිම රනිල බෝගයකි.' },
          { name: 'උඳු (Black Gram)', note: 'ප්‍රධාන වශයෙන් උතුරු සහ උතුරු මැද පළාත්වල ජනප්‍රියයි.' }
        ]
      }
    ]
  },
  {
    id: 'export',
    name: 'අපනයන සහ වාණිජ බෝග',
    englishName: 'Export & Commercial',
    description: 'ශ්‍රී ලංකාවට විදේශ විනිමය ලබාදෙන ප්‍රධාන වැවිලි බෝග සහ මහා පරිමාණ වාණිජ බෝග.',
    icon: Compass,
    color: 'from-emerald-600 to-teal-800',
    borderColor: 'border-emerald-100',
    bgColor: 'bg-emerald-50/50',
    textColor: 'text-emerald-700',
    subcategories: [
      {
        name: 'ප්‍රධාන අපනයන බෝග',
        crops: [
          { name: 'තේ (Tea)', note: 'ලෝක ප්‍රසිද්ධ "සීලෝන් ටී" ලෙස ශ්‍රී ලංකාවේ ප්‍රධානතම අපනයන කෘෂි බෝගය වේ.', featured: true },
          { name: 'රබර් (Rubber)', note: 'කර්මාන්ත සඳහා අමුද්‍රව්‍ය සපයන ප්‍රධාන වාණිජ බෝගයකි.' },
          { name: 'පොල් (Coconut)', note: 'දෛනික ආහාර වේලට මෙන්ම අපනයන කර්මාන්ත රැසකට දායක වේ.' }
        ]
      }
    ]
  },
  {
    id: 'spices',
    name: 'කුළුබඩු බෝග',
    englishName: 'Spices',
    description: 'සුවිශේෂී සුවඳ සහ රසය නිසා ලෝකප්‍රකට ශ්‍රී ලාංකීය කුළුබඩු බෝග.',
    icon: Flame,
    color: 'from-rose-500 to-red-700',
    borderColor: 'border-rose-100',
    bgColor: 'bg-rose-50/50',
    textColor: 'text-rose-700',
    subcategories: [
      {
        name: 'දේශීය කුළුබඩු වර්ග',
        crops: [
          { name: 'කුරුඳු (Cinnamon)', note: 'ලොව හොඳම සැබෑ කුරුඳු (True Cinnamon) සඳහා ශ්‍රී ලංකාව ලෝක ප්‍රසිද්ධය.', featured: true },
          { name: 'ගම්මිරිස් (Pepper)', note: 'කුළුබඩු අතරින් කළු රත්තරන් ලෙස හැඳින්වේ.' },
          { name: 'එනසාල් (Cardamom)', note: 'කඳුකර ප්‍රදේශවල වගා කරන උසස් වටිනාකමකින් යුතු බෝගයකි.' },
          { name: 'කරාබුනැටි (Cloves)', note: 'ඖෂධීය සහ සූපශාස්ත්‍ර වටිනාකම ඉහළ බෝගයකි.' },
          { name: 'සාදික්කා (Nutmeg)', note: 'සුවඳවත් කුළුබඩු වර්ගයක් ලෙස අපනයනය කෙරේ.' }
        ]
      }
    ]
  },
  {
    id: 'vegetables',
    name: 'එළවළු බෝග',
    englishName: 'Vegetables',
    description: 'ශ්‍රී ලංකාවේ විවිධ දේශගුණික කලාපවල වගා කෙරෙන එළවළු බෝග කාණ්ඩ.',
    icon: Leaf,
    color: 'from-green-500 to-emerald-600',
    borderColor: 'border-green-100',
    bgColor: 'bg-green-50/30',
    textColor: 'text-green-700',
    subcategories: [
      {
        name: 'පලා වර්ග (Leafy Vegetables)',
        crops: [
          { name: 'මුකුණුවැන්න' },
          { name: 'ගොටුකොළ', note: 'මතක ශක්තිය හා සෞඛ්‍යයට හිතකර ඔසු පලාවකි.' },
          { name: 'නිවිති' },
          { name: 'කංකුං' },
          { name: 'සාරණ' },
          { name: 'තම්පලා' }
        ]
      },
      {
        name: 'ගෙඩි එළවළු (Fruit Vegetables)',
        crops: [
          { name: 'තක්කාලි' },
          { name: 'වම්බටු' },
          { name: 'මිරිස්' },
          { name: 'මාළු මිරිස් (Capsicum)' },
          { name: 'බණ්ඩක්කා' },
          { name: 'වට්ටක්කා' },
          { name: 'පුහුල්' },
          { name: 'වැටකොළු' },
          { name: 'පතෝල' },
          { name: 'කරවිල' },
          { name: 'ලබු' },
          { name: 'පිපිඤ්ඤා' },
          { name: 'අළු කෙසෙල්' },
          { name: 'දඹල' },
          { name: 'බෝංචි' },
          { name: 'මෑකරල්' },
          { name: 'දීර්ඝ බෝංචි' }
        ]
      },
      {
        name: 'අල සහ මුල් වර්ග (Roots & Tubers)',
        crops: [
          { name: 'අර්තාපල්' },
          { name: 'බතල' },
          { name: 'මඤ්ඤොක්කා' },
          { name: 'කිරිඅල' },
          { name: 'බීට්රූට්' },
          { name: 'කැරට්' },
          { name: 'රාබු' }
        ]
      },
      {
        name: 'මල් සහ කොළ වර්ග (Flower & Leafy types)',
        crops: [
          { name: 'ගෝවා' },
          { name: 'මල්ගෝවා' },
          { name: 'ලීක්ස්' },
          { name: 'සලාද කොළ' },
          { name: 'බ්‍රොකොලි' }
        ]
      },
      {
        name: 'ළූණු සහ කඳ වර්ග (Onions & Stems)',
        crops: [
          { name: 'ලොකු ළූණු' },
          { name: 'රතු ළූණු' },
          { name: 'ලීක්ස්' },
          { name: 'සුදුළූණු' }
        ]
      },
      {
        name: 'රනිල එළවළු (Legume Vegetables)',
        crops: [
          { name: 'බෝංචි' },
          { name: 'කවුපි කරල්' },
          { name: 'මෑකරල්' },
          { name: 'කඩල කොළ (සමහර ප්‍රදේශවල)' }
        ]
      }
    ]
  },
  {
    id: 'fruits',
    name: 'පලතුරු බෝග',
    englishName: 'Fruits',
    description: 'ශ්‍රී ලංකාවේ සාරවත් පස සහ හිරු එළියෙන් පෝෂණය වන පලතුරු බෝග.',
    icon: Apple,
    color: 'from-pink-500 to-rose-600',
    borderColor: 'border-pink-100',
    bgColor: 'bg-pink-50/30',
    textColor: 'text-pink-700',
    subcategories: [
      {
        name: 'උෂ්ණ කලාපීය පලතුරු (Tropical Fruits)',
        crops: [
          { name: 'අඹ' },
          { name: 'කෙසෙල්' },
          { name: 'අන්නාසි' },
          { name: 'පැපොල්' },
          { name: 'අලිගැටපේර' },
          { name: 'දෙල්' },
          { name: 'කොස්' },
          { name: 'දුරියන්' },
          { name: 'රඹුටන්' },
          { name: 'මැංගුස්' },
          { name: 'ඇඹරැල්ලා' },
          { name: 'අනෝදා' },
          { name: 'ආටිචෝක් (Soursop)' },
          { name: 'බෙලි' },
          { name: 'වෙරළු' },
          { name: 'දිවුල්' }
        ]
      },
      {
        name: 'පැඟිරි (Citrus) වර්ග',
        crops: [
          { name: 'දොඩම්' },
          { name: 'නාරං' },
          { name: 'දෙහි' },
          { name: 'ලෙමන්' },
          { name: 'ජම්බෝල' }
        ]
      },
      {
        name: 'දේශීය පලතුරු (Native Fruits)',
        crops: [
          { name: 'උගුරැස්ස' },
          { name: 'නෙල්ලි' },
          { name: 'හිඹුටු' },
          { name: 'මාදං' },
          { name: 'වීර' },
          { name: 'පලු' },
          { name: 'එරමිණියා' },
          { name: 'කටු අනෝදා' },
          { name: 'කරඹ' },
          { name: 'ලෝවි' },
          { name: 'ජාම' },
          { name: 'රෝස ඇපල් (ජම්බු)' },
          { name: 'වෙරළු' }
        ]
      },
      {
        name: 'කඳුකර සහ ශීතල ප්‍රදේශවල පලතුරු (Upcountry/Cold Area)',
        crops: [
          { name: 'ස්ට්‍රෝබෙරි' },
          { name: 'පීච්' },
          { name: 'පේර (Guava)' },
          { name: 'පර්සිමන් (සීමිත වගාව)' }
        ]
      },
      {
        name: 'වාණිජ වශයෙන් බහුලව වගා කරන පලතුරු (Commercial)',
        crops: [
          { name: 'අඹ', featured: true },
          { name: 'කෙසෙල්', featured: true },
          { name: 'අන්නාසි', featured: true },
          { name: 'පැපොල්', featured: true },
          { name: 'අලිගැටපේර' },
          { name: 'රඹුටන්' },
          { name: 'දොඩම්' },
          { name: 'දෙහි' },
          { name: 'පේර' },
          { name: 'ජාම' },
          { name: 'අනෝදා' }
        ]
      }
    ]
  }
];

const CropList = () => {
  const [activeTab, setActiveTab] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  const handleTabChange = (tabId) => {
    setActiveTab(tabId);
  };

  const getFilteredCategories = () => {
    let categories = CROP_CATEGORIES;
    if (activeTab !== 'all') {
      categories = CROP_CATEGORIES.filter(cat => cat.id === activeTab);
    }

    if (!searchQuery.trim()) {
      return categories;
    }

    const query = searchQuery.toLowerCase();

    return categories.map(category => {
      const filteredSubcategories = category.subcategories.map(sub => {
        const filteredCrops = sub.crops.filter(crop => 
          crop.name.toLowerCase().includes(query) || 
          (crop.note && crop.note.toLowerCase().includes(query))
        );
        return { ...sub, crops: filteredCrops };
      }).filter(sub => sub.crops.length > 0);

      return { ...category, subcategories: filteredSubcategories };
    }).filter(category => category.subcategories.length > 0);
  };

  const filteredData = getFilteredCategories();

  return (
    <div className="space-y-6">
      {/* Search and Quick Filters bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        {/* Search Input */}
        <div className="relative w-full md:max-w-md">
          <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400">
            <Search size={16} />
          </div>
          <input
            type="text"
            placeholder="බෝග නම හෝ විස්තර සොයන්න (Search crop or details)..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-3 rounded-2xl border border-gray-200 focus:outline-none focus:border-blue-500 text-xs font-medium bg-white shadow-sm transition-all focus:ring-2 focus:ring-blue-100"
          />
        </div>

        {/* Tab Filters */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0 scrollbar-none max-w-full">
          <button
            onClick={() => handleTabChange('all')}
            className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
              activeTab === 'all'
                ? 'bg-blue-600 text-white shadow-md shadow-blue-500/10'
                : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'
            }`}
          >
            සියල්ල (All)
          </button>
          {CROP_CATEGORIES.map((cat) => {
            const Icon = cat.icon;
            return (
              <button
                key={cat.id}
                onClick={() => handleTabChange(cat.id)}
                className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 whitespace-nowrap ${
                  activeTab === cat.id
                    ? 'bg-blue-600 text-white shadow-md shadow-blue-500/10'
                    : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'
                }`}
              >
                <Icon size={14} />
                <span>{cat.name}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Categories Display Grid */}
      <div className="space-y-10">
        {filteredData.length > 0 ? (
          filteredData.map((category) => {
            const Icon = category.icon;
            return (
              <div 
                key={category.id} 
                className="bg-white border border-gray-100 rounded-3xl p-6 shadow-sm hover:shadow-md transition-shadow duration-300 relative overflow-hidden"
              >
                {/* Header background glow */}
                <div className={`absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r ${category.color}`} />
                
                {/* Category Title Header */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6 pb-4 border-b border-gray-50">
                  <div className="flex items-center gap-3">
                    <div className={`p-2.5 rounded-2xl bg-gradient-to-tr ${category.color} text-white shadow-sm`}>
                      <Icon size={20} />
                    </div>
                    <div>
                      <h2 className="text-base font-extrabold text-gray-800 tracking-tight">{category.name}</h2>
                      <span className="text-[10px] text-gray-400 font-bold tracking-wider uppercase">{category.englishName}</span>
                    </div>
                  </div>
                  <div className="text-xs text-gray-500 font-medium max-w-md sm:text-right">
                    {category.description}
                  </div>
                </div>

                {/* Subcategories & Crops Grid */}
                <div className="space-y-8">
                  {category.subcategories.map((sub, sIdx) => (
                    <div key={sIdx} className="space-y-4">
                      {category.subcategories.length > 1 && (
                        <h3 className="text-xs font-black text-gray-400 uppercase tracking-widest flex items-center gap-2">
                          <span className="w-1.5 h-1.5 rounded-full bg-blue-500"></span>
                          {sub.name}
                        </h3>
                      )}
                      
                      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3.5">
                        {sub.crops.map((crop, cIdx) => (
                          <div 
                            key={cIdx} 
                            className={`p-4 rounded-2xl border transition-all duration-200 flex flex-col justify-between group ${
                              crop.featured 
                                ? `${category.bgColor} ${category.borderColor} shadow-sm shadow-blue-500/5 hover:scale-[1.01]` 
                                : 'border-gray-100 hover:border-gray-200 hover:bg-gray-50/50'
                            }`}
                          >
                            <div>
                              <div className="flex items-start justify-between gap-2">
                                <span className={`font-bold text-xs ${crop.featured ? category.textColor : 'text-gray-800'}`}>
                                  {crop.name}
                                </span>
                                {crop.featured && (
                                  <span className={`p-0.5 rounded-md ${category.bgColor} text-[9px] font-black tracking-wide uppercase flex items-center gap-0.5`}>
                                    <Star size={10} className="fill-current text-amber-500" />
                                    <span>Special</span>
                                  </span>
                                )}
                              </div>
                              {crop.note && (
                                <p className="text-[10px] text-gray-500 mt-2.5 leading-relaxed font-medium">
                                  {crop.note}
                                </p>
                              )}
                            </div>
                            
                            {/* Visual card decorations */}
                            <div className="flex justify-between items-center mt-3 pt-3 border-t border-gray-50/50">
                              <span className="text-[9px] text-gray-400 font-semibold uppercase tracking-wider">Sri Lanka</span>
                              <Sprout size={12} className={`opacity-0 group-hover:opacity-100 transition-opacity ${crop.featured ? category.textColor : 'text-gray-300'}`} />
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })
        ) : (
          <div className="bg-white border border-gray-100 rounded-3xl p-12 text-center max-w-md mx-auto">
            <Sprout size={48} className="text-gray-300 mx-auto stroke-[1.5] mb-3.5 animate-bounce" />
            <h3 className="text-sm font-bold text-gray-700">කිසිදු බෝගයක් හමු නොවීය</h3>
            <p className="text-xs text-gray-400 mt-1">ඔබ ඇතුළත් කළ සෙවුම් පදයට ගැළපෙන බෝගයක් අප සතුව නැත.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default CropList;
