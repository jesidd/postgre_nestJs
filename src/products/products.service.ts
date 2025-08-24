import { BadRequestException, Injectable, Logger, NotFoundException } from '@nestjs/common';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Product } from './entities/product.entity';
import { PaginationDto } from 'src/common/dto/pagination.dto';

@Injectable()
export class ProductsService {

  private readonly logger = new Logger('ProductsService');

  constructor(
    @InjectRepository(Product)
    private readonly productsRepository: Repository<Product>,
  ) {}

  async create(createProductDto: CreateProductDto) {
    try{

      if ( !createProductDto.slug){
        createProductDto.slug = createProductDto.title
        .replaceAll(' ', '-')
        .replaceAll("'", '')
        .toLowerCase();
      }else{
        createProductDto.slug = createProductDto.slug
        .replaceAll(' ', '-')
        .replaceAll("'", '')
        .toLowerCase();
      }


      const product = this.productsRepository.create(createProductDto);
      await this.productsRepository.save(product);
      return product;
    }catch(error){
      this.handleException(error);
    }
  }

  async findAll(paginationDto: PaginationDto) {

    const { limit, offset } = paginationDto;

    const products = await this.productsRepository.find({
      take: limit,
      skip: offset,
    });

    return products;
  }

  async findOne(id: string) {
    const product = await this.productsRepository.findOneBy({id});

    if (!product){
      throw new NotFoundException(`Product with id ${id} not found`);
    }
    return product;
  }

  update(id: number, updateProductDto: UpdateProductDto) {
    return `This action updates a #${id} product`;
  }

  async remove(id: string) {
    const product = await this.findOne(id);

    await this.productsRepository.remove(product);
  }

  private handleException(error: any) {
    this.logger.error(error);
    if (error.code === '23505') {
      throw new BadRequestException(error.detail);
    }
    throw new Error('Unexpected error, check server logs');
  }
}
