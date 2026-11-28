import type { Collection, Db } from 'mongodb';
import type { ChatMessage, Conversation } from '../types/chat';

interface StoredConversation extends Omit<Conversation, 'id'> {
  _id: string;
}

export class ConversationRepository {
  private readonly conversations: Collection<StoredConversation>;

  constructor(db: Db) {
    this.conversations = db.collection<StoredConversation>('conversations');
  }

  async addUserMessage(
    id: string,
    title: string,
    message: ChatMessage,
  ): Promise<void> {
    await this.conversations.updateOne(
      { _id: id },
      {
        $setOnInsert: {
          title,
          createdAt: message.createdAt,
          messages: [],
        },
        $set: { updatedAt: message.createdAt },
      },
      { upsert: true },
    );

    await this.conversations.updateOne(
      { _id: id, 'messages.id': { $ne: message.id } },
      {
        $set: { updatedAt: message.createdAt },
        $push: { messages: message },
      },
    );
  }

  async addAssistantMessage(id: string, message: ChatMessage): Promise<void> {
    await this.conversations.updateOne(
      {
        _id: id,
        'messages.replyToMessageId': { $ne: message.replyToMessageId },
      },
      {
        $set: { updatedAt: message.createdAt },
        $push: { messages: message },
      },
    );
  }

  async findAssistantReply(
    id: string,
    userMessageId: string,
  ): Promise<ChatMessage | null> {
    const conversation = await this.conversations.findOne({ _id: id });
    return (
      conversation?.messages.find(
        (message) =>
          message.role === 'assistant' &&
          message.replyToMessageId === userMessageId,
      ) ?? null
    );
  }

  async getMessages(id: string): Promise<ChatMessage[]> {
    const conversation = await this.conversations.findOne(
      { _id: id },
      { projection: { messages: 1 } },
    );
    return conversation?.messages ?? [];
  }

  async list(): Promise<Conversation[]> {
    const docs = await this.conversations
      .find({}, { projection: { _id: 1, title: 1, messages: 1, updatedAt: 1 } })
      .sort({ updatedAt: -1 })
      .toArray();

    return docs.map(({ _id, title, messages, updatedAt }) => ({
      id: _id,
      title,
      messages,
      updatedAt,
    }));
  }
}
