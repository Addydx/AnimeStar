<script>
	import { enhance } from '$app/forms';
	import CommentThread from './CommentThread.svelte';

	/** @type {{ comment: any, currentUserId: string | null, canReply: boolean }} */
	let { comment, currentUserId, canReply } = $props();

	let replying = $state(false);
	let replyContent = $state('');

	const dateLabel = $derived(
		new Intl.DateTimeFormat('es-ES', { dateStyle: 'medium', timeStyle: 'short' }).format(
			new Date(comment.created_at)
		)
	);
</script>

<li class="comment">
	<div class="comment-body">
		<div class="comment-meta">
			<span class="comment-author">{comment.username}</span>
			<span class="comment-date">{dateLabel}</span>
		</div>
		<p class="comment-content">{comment.content}</p>
		<div class="comment-actions">
			{#if canReply}
				<button type="button" class="comment-action" onclick={() => (replying = !replying)}>
					{replying ? 'Cancelar' : 'Responder'}
				</button>
			{/if}
			{#if currentUserId === comment.user_id}
				<form
					method="POST"
					action="?/deleteComment"
					use:enhance
					onsubmit={(e) => {
						if (!confirm('¿Eliminar este comentario?')) e.preventDefault();
					}}
				>
					<input type="hidden" name="commentId" value={comment.id} />
					<button type="submit" class="comment-action comment-action-danger">Eliminar</button>
				</form>
			{/if}
		</div>

		{#if replying}
			<form
				method="POST"
				action="?/addComment"
				class="reply-form"
				use:enhance={() => {
					return async ({ update }) => {
						await update();
						replying = false;
						replyContent = '';
					};
				}}
			>
				<input type="hidden" name="parentId" value={comment.id} />
				<textarea name="content" bind:value={replyContent} maxlength="2000" required placeholder="Escribe tu respuesta…"
				></textarea>
				<button type="submit" class="form-button">Responder</button>
			</form>
		{/if}
	</div>

	{#if comment.replies?.length}
		<ul class="replies">
			{#each comment.replies as reply (reply.id)}
				<CommentThread comment={reply} {currentUserId} {canReply} />
			{/each}
		</ul>
	{/if}
</li>

<style>
	.comment {
		list-style: none;
	}

	.comment-body {
		background: var(--paper-100);
		border-radius: 4px;
		padding: 14px 16px;
	}

	.comment-meta {
		display: flex;
		align-items: baseline;
		gap: 10px;
		margin-bottom: 6px;
	}

	.comment-author {
		font-family: var(--font-body);
		font-weight: 600;
		font-size: 0.85rem;
		color: var(--ink-text);
	}

	.comment-date {
		font-family: var(--font-mono);
		font-size: 0.7rem;
		color: var(--ink-text);
		opacity: 0.55;
	}

	.comment-content {
		color: var(--ink-text);
		line-height: 1.5;
		margin: 0 0 8px;
		white-space: pre-wrap;
		overflow-wrap: break-word;
	}

	.comment-actions {
		display: flex;
		gap: 14px;
	}

	.comment-action {
		background: none;
		border: none;
		padding: 0;
		font-family: var(--font-mono);
		font-size: 0.7rem;
		text-transform: uppercase;
		letter-spacing: 0.06em;
		color: var(--stamp-teal);
		cursor: pointer;
	}

	.comment-action:hover {
		text-decoration: underline;
	}

	.comment-action-danger {
		color: var(--stamp-red);
	}

	.reply-form {
		margin-top: 10px;
		display: flex;
		flex-direction: column;
		gap: 8px;
	}

	.reply-form textarea {
		font-family: var(--font-body);
		font-size: 0.9rem;
		padding: 8px 10px;
		border-radius: 4px;
		border: 1px solid var(--ink-700);
		background: var(--ink-900);
		color: var(--parchment);
		resize: vertical;
		min-height: 60px;
	}

	.reply-form .form-button {
		align-self: flex-start;
		width: auto;
		padding: 6px 16px;
		font-size: 0.85rem;
	}

	.replies {
		list-style: none;
		margin: 10px 0 0;
		padding: 0 0 0 24px;
		border-left: 2px dashed var(--parchment-dim);
		display: flex;
		flex-direction: column;
		gap: 10px;
	}
</style>
