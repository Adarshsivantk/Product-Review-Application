import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { getModelToken } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Product } from './products/product.schema';

async function updateImages() {
  const app = await NestFactory.createApplicationContext(AppModule);
  const productModel = app.get<Model<Product>>(getModelToken(Product.name));

  await productModel.updateOne(
    { name: 'iPhone 15 Pro' },
    { image: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9' }
  );

  await productModel.updateOne(
    { name: 'Samsung Galaxy S24' },
    { image: 'https://images.unsplash.com/photo-1610945265064-0e34e5519bbf' }
  );

  await productModel.updateOne(
    { name: 'Sony WH-1000XM5' },
    { image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e' }
  );

  await productModel.updateOne(
    { name: 'MacBook Pro M3' },
    { image: 'https://images.unsplash.com/photo-1517336714739-489689fd1ca8' }
  );

  await productModel.updateOne(
    { name: 'Nike Air Max 270' },
    { image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff' }
  );

  console.log('✅ Product images updated');
  await app.close();
}

updateImages();