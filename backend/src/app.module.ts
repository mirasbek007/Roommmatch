import { type INestApplication, Module, ValidationPipe } from '@nestjs/common';
import { AuthModule } from './auth/auth.module.js';
import { DatabaseModule } from './database/prisma.service.js';
import { PrivacyModule } from './privacy/privacy.module.js';
import { ProfileModule } from './profile/profile.module.js';
import { QuestionnaireModule } from './questionnaire/questionnaire.module.js';
import { RecommendationModule } from './recommendation/recommendation.module.js';

@Module({
  imports: [
    DatabaseModule, AuthModule, PrivacyModule, ProfileModule, QuestionnaireModule, RecommendationModule,
  ],
})
export class AppModule {}

/** Settings shared by the server and the tests. Unknown fields are refused. */
export function configure(app: INestApplication): INestApplication {
  app.useGlobalPipes(new ValidationPipe({ transform: true, whitelist: true, forbidNonWhitelisted: true }));
  app.enableShutdownHooks();
  return app;
}
