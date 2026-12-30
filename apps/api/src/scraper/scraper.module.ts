import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { AuthModule } from '../auth/auth.module';
import { CarsModule } from '../cars/cars.module';
import { MediaModule } from '../media/media.module';
import { SettingsModule } from '../settings/settings.module';
import { WebsiteValuesModule } from '../website-values/website-values.module';
import {
  ScraperController,
  ScraperInternalController,
  ScraperPublicController,
} from './scraper.controller';
import { ScrapeRun, ScrapeRunSchema } from './scrape-run.schema';
import { ScraperService } from './scraper.service';

@Module({
  imports: [
    AuthModule,
    CarsModule,
    MediaModule,
    SettingsModule,
    WebsiteValuesModule,
    MongooseModule.forFeature([{ name: ScrapeRun.name, schema: ScrapeRunSchema }]),
  ],
  controllers: [ScraperPublicController, ScraperController, ScraperInternalController],
  providers: [ScraperService],
  exports: [ScraperService],
})
export class ScraperModule {}
