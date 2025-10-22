import {
  IsEnum,
  IsMongoId,
  IsOptional,
  IsString,
  IsUrl,
} from 'class-validator';

export enum DocumentType {
  INVOICE = 'INVOICE',
  PACKING_LIST = 'PACKING_LIST',
  BILL_OF_LADING = 'BILL_OF_LADING',
  CUSTOMS = 'CUSTOMS',
  CERTIFICATE = 'CERTIFICATE',
  OTHER = 'OTHER',
}

export class CreateDocumentDto {
  @IsMongoId()
  shipmentId: string;

  @IsString()
  name: string;

  @IsEnum(DocumentType)
  type: DocumentType;

  @IsUrl()
  url: string;

  @IsOptional()
  @IsString()
  description?: string;
}
