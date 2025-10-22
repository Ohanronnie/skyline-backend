import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { DocumentFile, DocumentFileDocument } from './documents.schema';

@Injectable()
export class DocumentsService {
  constructor(
    @InjectModel(DocumentFile.name)
    private readonly documentModel: Model<DocumentFileDocument>,
  ) {}

  async create(data: Partial<DocumentFile>) {
    const doc = new this.documentModel(data);
    return doc.save();
  }

  async findAll() {
    return this.documentModel.find().exec();
  }

  async findOne(id: string) {
    const found = await this.documentModel.findById(id).exec();
    if (!found) throw new NotFoundException('Document not found');
    return found;
  }

  async remove(id: string) {
    const res = await this.documentModel.findByIdAndDelete(id).exec();
    if (!res) throw new NotFoundException('Document not found');
    return { deleted: true };
  }

  async forShipment(id: string) {
    return this.documentModel.find({ shipmentId: id }).exec();
  }
}
