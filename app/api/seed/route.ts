import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/db/mongoose';
import { User } from '@/lib/db/models/User';
import { Product } from '@/lib/db/models/Product';
import { Inventory } from '@/lib/db/models/Inventory';
import bcrypt from 'bcryptjs';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    await connectDB();

    const existingUsers = await User.countDocuments();
    if (existingUsers > 0) {
      return NextResponse.json({ message: 'Database already has data. Seed skipped.' });
    }

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash('bakery123', salt);

    // 1. Create Users
    const admin = await User.create({
      name: 'Haji Usman (Owner)',
      nameUrdu: 'حاجی عثمان (مالک)',
      username: 'admin',
      passwordHash,
      role: 'admin',
      salesmanType: null,
      phone: '0300-1234567',
      isActive: true,
    });

    const munshi = await User.create({
      name: 'Munshi Akram',
      nameUrdu: 'منشی اکرم',
      username: 'munshi',
      passwordHash,
      role: 'munshi',
      salesmanType: null,
      phone: '0301-2345678',
      isActive: true,
    });

    const salesmanAli = await User.create({
      name: 'Ali Raza',
      nameUrdu: 'علی رضا',
      username: 'ali',
      passwordHash,
      role: 'salesman',
      salesmanType: 'field',
      phone: '0302-3456789',
      isActive: true,
    });

    const salesmanTariq = await User.create({
      name: 'Tariq Mehmood',
      nameUrdu: 'طارق محمود',
      username: 'tariq',
      passwordHash,
      role: 'salesman',
      salesmanType: 'field',
      phone: '0303-4567890',
      isActive: true,
    });

    const shopSalesman = await User.create({
      name: 'Main Floor Retail Shop',
      nameUrdu: 'مین فلور ریٹیل دکان',
      username: 'shop',
      passwordHash,
      role: 'salesman',
      salesmanType: 'shop',
      phone: '0304-5678901',
      isActive: true,
    });

    // 2. Create Products
    const sheetProducts = [
      { serial: 1, name: 'Barfi', nameUrdu: 'برفی', rate: 850, category: 'sweets' },
      { serial: 2, name: 'Rasgulla / Jamun', nameUrdu: 'رسگلے / جامن', rate: 650, category: 'sweets' },
      { serial: 3, name: 'Plain Bengali', nameUrdu: 'سادہ بنگالی', rate: 700, category: 'sweets' },
      { serial: 4, name: 'Khoya Bengali', nameUrdu: 'کھویا بنگالی', rate: 700, category: 'sweets' },
      { serial: 5, name: 'Manpasand', nameUrdu: 'من پسند', rate: 700, category: 'sweets' },
      { serial: 7, name: 'Meso', nameUrdu: 'میسو', rate: 700, category: 'sweets' },
      { serial: 9, name: 'Multani Halwa', nameUrdu: 'ملتانی حلوہ', rate: 750, category: 'sweets' },
      { serial: 13, name: 'Plain Apple Cake', nameUrdu: 'پلین ایپل کیک', rate: 320, category: 'sweets' },
      { serial: 14, name: 'Black Forest Cake', nameUrdu: 'بلیک فورسٹ کیک', rate: 370, category: 'sweets' },
      { serial: 15, name: 'Chocolate Cake', nameUrdu: 'چاکلیٹ کیک', rate: 420, category: 'sweets' },
      { serial: 19, name: 'Large Bread', nameUrdu: 'بڑی بریڈ', rate: 180, category: 'bread' },
      { serial: 20, name: 'Small Bread', nameUrdu: 'چھوٹی بریڈ', rate: 90, category: 'bread' },
      { serial: 22, name: 'Khoya Ras', nameUrdu: 'کھویا رس', rate: 140, category: 'sweets' },
      { serial: 23, name: 'Rusk ½ kg', nameUrdu: 'رس ½ کلو', rate: 210, category: 'bread' },
      { serial: 27, name: 'Cake Rusk Special', nameUrdu: 'کیک رس اسپیشل', rate: 700, category: 'bread' },
      { serial: 28, name: 'Biscuit Special', nameUrdu: 'بسکٹ اسپیشل', rate: 600, category: 'bread' },
      { serial: 30, name: 'Sheermal', nameUrdu: 'شیرمال', rate: 45, category: 'bread' },
      { serial: 32, name: 'Bakarkhani', nameUrdu: 'باقرخانی', rate: 600, category: 'bread' },
      { serial: 38, name: 'Fried Sandwich', nameUrdu: 'فرائی سینڈوچ', rate: 60, category: 'savory' },
      { serial: 39, name: 'Mayonnaise Sandwich', nameUrdu: 'مایونیز سینڈوچ', rate: 140, category: 'savory' },
      { serial: 40, name: 'Drumstick', nameUrdu: 'ڈرم سٹک', rate: 120, category: 'savory' },
      { serial: 41, name: 'Chicken Roll', nameUrdu: 'چکن رول', rate: 60, category: 'savory' },
      { serial: 49, name: 'Box, 1 kg size', nameUrdu: 'ڈبہ 1 کلو والا', rate: 38, category: 'other' },
      { serial: 50, name: 'Box, ½ kg', nameUrdu: 'ڈبے ½ کلو', rate: 30, category: 'other' },
      { serial: 54, name: 'Shakarpare', nameUrdu: 'شکر پارے', rate: 330, category: 'sweets' },
      { serial: 61, name: 'Kuch Tikki', nameUrdu: 'کچھ ٹکی', rate: 35, category: 'sweets' },
      { serial: 62, name: 'Cup Patisa', nameUrdu: 'کپ پتیسہ', rate: 15, category: 'sweets' },
    ] as const;

    const productsData = [
      { name: 'Gulab Jamun (گلاب جامن)', nameUrdu: 'گلاب جامن', unit: 'kg', wholesalePrice: 850, retailPrice: 1100, category: 'sweets' },
      { name: 'Rasgulla (رس گلہ)', nameUrdu: 'رس گلہ', unit: 'kg', wholesalePrice: 800, retailPrice: 1050, category: 'sweets' },
      { name: 'Cham Cham (چم چم)', nameUrdu: 'چم چم', unit: 'kg', wholesalePrice: 900, retailPrice: 1200, category: 'sweets' },
      { name: 'Milky Bread Large (ملکی ڈبل روٹی)', nameUrdu: 'ملکی ڈبل روٹی بڑی', unit: 'piece', wholesalePrice: 160, retailPrice: 200, category: 'bread' },
      { name: 'Plain Bread Medium (سادہ بریڈ)', nameUrdu: 'سادہ بریڈ درمیانی', unit: 'piece', wholesalePrice: 120, retailPrice: 150, category: 'bread' },
      { name: 'Bakery Rusk (بیکری رس)', nameUrdu: 'بیکری رس', unit: 'kg', wholesalePrice: 450, retailPrice: 600, category: 'bread' },
      { name: 'Chicken Patties (چکن پیٹیز)', nameUrdu: 'چکن پیٹیز', unit: 'piece', wholesalePrice: 65, retailPrice: 90, category: 'savory' },
      { name: 'Vegetable Samosa (سبزی سموسہ)', nameUrdu: 'سبزی سموسہ', unit: 'dozen', wholesalePrice: 300, retailPrice: 420, category: 'savory' },
      { name: 'Chocolate Pastry (چاکلیٹ پیسٹری)', nameUrdu: 'چاکلیٹ پیسٹری', unit: 'piece', wholesalePrice: 110, retailPrice: 160, category: 'sweets' },
      { name: 'Fruit Cake', nameUrdu: 'فروٹ کیک', unit: 'kg', wholesalePrice: 140, retailPrice: 140, category: 'sweets' },
      ...sheetProducts.map(({ serial, name, nameUrdu, rate, category }) => ({
        name,
        nameUrdu,
        unit: 'kg',
        wholesalePrice: rate,
        retailPrice: rate,
        category,
      })),
    ];

    const createdProducts = await Product.insertMany(productsData);

    // 3. Create Initial Inventory
    for (const prod of createdProducts) {
      await Inventory.create({
        productId: prod._id,
        quantity: 100,
        unit: prod.unit,
        lastUpdated: new Date(),
        updatedBy: munshi._id,
      });
    }

    return NextResponse.json({
      success: true,
      message: 'Seed completed successfully! Default password for all users is: bakery123',
      users: ['admin', 'munshi', 'ali', 'tariq', 'shop'],
      productsCount: createdProducts.length,
    });
  } catch (error: any) {
    console.error('Seed error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
