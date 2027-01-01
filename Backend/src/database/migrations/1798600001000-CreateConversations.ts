import { MigrationInterface, QueryRunner } from "typeorm";

/** Matches the existing conversations, participants and messages tables. */
export class CreateConversations1798600001000 implements MigrationInterface {
  name = "CreateConversations1798600001000";

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      DO $$ BEGIN
        CREATE TYPE "public"."conversations_context_type_enum"
        AS ENUM ('APPLICATION', 'PROPOSAL', 'ENGAGEMENT');
      EXCEPTION WHEN duplicate_object THEN NULL;
      END $$;
    `);

    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "conversations" (
        "id" uuid NOT NULL DEFAULT gen_random_uuid(),
        "context_type" "public"."conversations_context_type_enum" NOT NULL,
        "context_id" uuid NOT NULL,
        "application_id" uuid,
        "proposal_id" uuid,
        "engagement_id" uuid,
        "last_message_at" TIMESTAMP WITH TIME ZONE,
        "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
        "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
        CONSTRAINT "PK_conversations_id" PRIMARY KEY ("id"),
        CONSTRAINT "FK_conversations_application"
          FOREIGN KEY ("application_id")
          REFERENCES "job_applications"("id")
          ON DELETE CASCADE,
        CONSTRAINT "FK_conversations_proposal"
          FOREIGN KEY ("proposal_id")
          REFERENCES "proposals"("id")
          ON DELETE CASCADE,
        CONSTRAINT "FK_conversations_engagement"
          FOREIGN KEY ("engagement_id")
          REFERENCES "engagements"("id")
          ON DELETE CASCADE
      )
    `);

    await queryRunner.query(`
      CREATE UNIQUE INDEX IF NOT EXISTS "UQ_conversations_context"
      ON "conversations" ("context_type", "context_id")
    `);
    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "IDX_conversations_context"
      ON "conversations" ("context_type", "context_id")
    `);
    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "IDX_conversations_last_message_at"
      ON "conversations" ("last_message_at")
    `);

    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "conversation_participants" (
        "id" uuid NOT NULL DEFAULT gen_random_uuid(),
        "conversation_id" uuid NOT NULL,
        "user_id" uuid NOT NULL,
        "joined_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
        "last_read_at" TIMESTAMP WITH TIME ZONE,
        CONSTRAINT "PK_conversation_participants_id" PRIMARY KEY ("id"),
        CONSTRAINT "FK_conversation_participants_conversation"
          FOREIGN KEY ("conversation_id")
          REFERENCES "conversations"("id")
          ON DELETE CASCADE,
        CONSTRAINT "FK_conversation_participants_user"
          FOREIGN KEY ("user_id")
          REFERENCES "users"("id")
          ON DELETE CASCADE
      )
    `);

    await queryRunner.query(`
      CREATE UNIQUE INDEX IF NOT EXISTS "UQ_conversation_participants_conv_user"
      ON "conversation_participants" ("conversation_id", "user_id")
    `);
    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "IDX_conversation_participants_conversation_id"
      ON "conversation_participants" ("conversation_id")
    `);
    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "IDX_conversation_participants_user_id"
      ON "conversation_participants" ("user_id")
    `);

    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "messages" (
        "id" uuid NOT NULL DEFAULT gen_random_uuid(),
        "conversation_id" uuid NOT NULL,
        "sender_user_id" uuid NOT NULL,
        "content" text NOT NULL,
        "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
        "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
        CONSTRAINT "PK_messages_id" PRIMARY KEY ("id"),
        CONSTRAINT "FK_messages_conversation"
          FOREIGN KEY ("conversation_id")
          REFERENCES "conversations"("id")
          ON DELETE CASCADE,
        CONSTRAINT "FK_messages_sender"
          FOREIGN KEY ("sender_user_id")
          REFERENCES "users"("id")
          ON DELETE RESTRICT
      )
    `);

    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "IDX_messages_conversation_created"
      ON "messages" ("conversation_id", "created_at")
    `);
    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "IDX_messages_sender_user_id"
      ON "messages" ("sender_user_id")
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE IF EXISTS "messages"`);
    await queryRunner.query(`DROP TABLE IF EXISTS "conversation_participants"`);
    await queryRunner.query(`DROP TABLE IF EXISTS "conversations"`);
    await queryRunner.query(
      `DROP TYPE IF EXISTS "public"."conversations_context_type_enum"`,
    );
  }
}
