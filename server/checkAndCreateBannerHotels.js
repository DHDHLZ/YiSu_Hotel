const { Hotel } = require('./models');
const { RoomType } = require('./models');

// 广告中显示的酒店数据
const bannerHotels = [
  {
    id: 1,
    hotelId: 1,
    hotelName: "湖畔豪华度假酒店",
    city: "上海市",
    address: "上海市浦东新区环湖路123号",
    starLevel: 5,
    openingDate: "2024-01-01",
    images: [
      "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=luxury%20hotel%20exterior%20with%20modern%20design%20and%20beautiful%20landscape&image_size=landscape_16_9"
    ],
    roomTypes: [
      {
        name: "豪华湖景房",
        price: 1280,
        originalPrice: 1680,
        roomCount: 20
      },
      {
        name: "行政套房",
        price: 2180,
        originalPrice: 2680,
        roomCount: 10
      }
    ]
  },
  {
    id: 2,
    hotelId: 2,
    hotelName: "湖景生态度假酒店",
    city: "上海市",
    address: "上海市青浦区湖光路456号",
    starLevel: 4,
    openingDate: "2024-02-01",
    images: [
      "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=eco%20friendly%20hotel%20with%20lake%20view&image_size=landscape_16_9"
    ],
    roomTypes: [
      {
        name: "生态景观房",
        price: 880,
        originalPrice: 1080,
        roomCount: 30
      },
      {
        name: "家庭套房",
        price: 1280,
        originalPrice: 1580,
        roomCount: 15
      }
    ]
  },
  {
    id: 3,
    hotelId: 3,
    hotelName: "花海湖畔度假酒店",
    city: "上海市",
    address: "上海市松江区花湖路789号",
    starLevel: 4,
    openingDate: "2024-03-01",
    images: [
      "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=hotel%20with%20colorful%20flower%20garden%20and%20lake%20view&image_size=landscape_16_9"
    ],
    roomTypes: [
      {
        name: "花海景观房",
        price: 980,
        originalPrice: 1280,
        roomCount: 25
      },
      {
        name: "蜜月套房",
        price: 1580,
        originalPrice: 1880,
        roomCount: 10
      }
    ]
  },
  {
    id: 4,
    hotelId: 4,
    hotelName: "校园附近快捷酒店",
    city: "上海市",
    address: "上海市杨浦区大学路101号",
    starLevel: 3,
    openingDate: "2024-04-01",
    images: [
      "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=budget%20hotel%20near%20university%20campus&image_size=landscape_16_9"
    ],
    roomTypes: [
      {
        name: "标准单人间",
        price: 380,
        originalPrice: 480,
        roomCount: 40
      },
      {
        name: "标准双人间",
        price: 480,
        originalPrice: 580,
        roomCount: 30
      }
    ]
  },
  {
    id: 5,
    hotelId: 5,
    hotelName: "学府周边精品酒店",
    city: "上海市",
    address: "上海市徐汇区学府路202号",
    starLevel: 4,
    openingDate: "2024-05-01",
    images: [
      "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=boutique%20hotel%20near%20educational%20institution&image_size=landscape_16_9"
    ],
    roomTypes: [
      {
        name: "精品单人间",
        price: 580,
        originalPrice: 680,
        roomCount: 25
      },
      {
        name: "精品双人间",
        price: 680,
        originalPrice: 780,
        roomCount: 20
      }
    ]
  }
];

async function checkAndCreateBannerHotels() {
  try {
    console.log('正在检查广告中显示的酒店数据...');
    
    for (const bannerHotel of bannerHotels) {
      console.log(`\n检查酒店: ${bannerHotel.hotelName}`);
      
      // 检查数据库中是否已存在该酒店
      const existingHotel = await Hotel.findOne({ 
        where: {
          'name.zh': bannerHotel.hotelName
        }
      });
      
      if (existingHotel) {
        console.log(`酒店 ${bannerHotel.hotelName} 已存在，状态: ${existingHotel.status}`);
      } else {
        console.log(`酒店 ${bannerHotel.hotelName} 不存在，正在创建...`);
        
        // 创建酒店
        const hotel = await Hotel.create({
          name: {
            zh: bannerHotel.hotelName,
            en: bannerHotel.hotelName
          },
          address: bannerHotel.address,
          city: bannerHotel.city,
          starLevel: bannerHotel.starLevel,
          openingDate: bannerHotel.openingDate,
          images: bannerHotel.images,
          attractions: [],
          transportation: [],
          shoppingMalls: [],
          status: 'approved',
          createdBy: 1
        });
        
        console.log(`酒店 ${bannerHotel.hotelName} 创建成功，ID: ${hotel.id}`);
        
        // 创建房型
        for (const roomType of bannerHotel.roomTypes) {
          await RoomType.create({
            hotelId: hotel.id,
            name: roomType.name,
            price: roomType.price,
            originalPrice: roomType.originalPrice,
            description: '',
            facilities: [],
            roomCount: roomType.roomCount
          });
        }
        
        console.log(`酒店 ${bannerHotel.hotelName} 的房型创建成功`);
      }
    }
    
    console.log('\n广告酒店检查和创建完成！');
  } catch (error) {
    console.error('操作出错:', error.message);
    console.error('错误堆栈:', error.stack);
  } finally {
    process.exit();
  }
}

checkAndCreateBannerHotels();
