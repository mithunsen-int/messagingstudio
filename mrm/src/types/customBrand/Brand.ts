import { BaseEntity } from '../base';

export interface Brand {
    name: string;
    description: string;
    website: string;
    logo: string;
    privacyPolicy?: string;
    termsOfService?: string;
}

export interface BrandRequest extends Partial<Brand> {}

export interface BrandResponse extends Brand, BaseEntity {}