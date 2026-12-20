import { Module } from '@nestjs/common';
import { ChatRetentionScheduler } from './chat-retention.scheduler';
import { ClientChatController, LawyerChatController } from './chat.controller';
import { ClientChatService } from './client-chat.service';
import { LawyerChatService } from './lawyer-chat.service';
import { MessageCipher } from './message-cipher';
import { TeamChatController } from './team-chat.controller';
import { TeamChatService } from './team-chat.service';

@Module({
  controllers: [ClientChatController, LawyerChatController, TeamChatController],
  providers: [
    ClientChatService,
    LawyerChatService,
    TeamChatService,
    ChatRetentionScheduler,
    MessageCipher,
  ],
})
export class ChatModule {}
