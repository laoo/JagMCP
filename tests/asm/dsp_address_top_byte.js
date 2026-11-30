;-*-asm-*-
; RUN: --mem $4000:$10
; The DSP loads and stores through addresses whose top byte is set. The data address is 24 bits
; (gpu_mem.v dataddr[23:0]), so the top byte is not taken: $FFF1C000 is the local RAM at $F1C000,
; as a Hively player's SFX table at SfxDelta+($ff<<24). Long words, words and bytes, with the top
; bytes $FF, $80 and $01; the indexed forms (r14+n) and (r14+r0); Jerry's wave ROM; a register of
; the DSP (D_MTXA, a store); main RAM through the gateway. It first waits in its local RAM until the
; boot program's 68000 has stopped.
	dsp
	include "jaghard.inc"
	RUN	D_RAM
	movei	#200,r0
.wait	subq	#1,r0
	jr	ne,.wait
	nop
	movei	#$f1c000,r15
	move	r15,r14
	moveq	#0,r0
	moveq	#8,r1
.clear	store	r0,(r14)
	subq	#1,r1
	jr	ne,.clear
	addq	#4,r14
; local RAM, a long word: stored through $FFF1C000, read back through both addresses
	movei	#$fff1c000,r14
	movei	#$11223344,r1
	store	r1,(r14)
	load	(r15),r2
	load	(r14),r3
; a word through $80F1C010, a byte through $01F1C013
	movei	#$80f1c010,r4
	movei	#$5566,r5
	storew	r5,(r4)
	movei	#$01f1c013,r6
	moveq	#$17,r7
	storeb	r7,(r6)
	load	(r15+$10),r8
	loadw	(r4),r9
	loadb	(r6),r10
; indexed: base $FFF1C000 plus 8, plus r0 = 12
	movei	#$99aabbcc,r11
	store	r11,(r14+8)
	load	(r15+8),r12
	moveq	#12,r0
	store	r1,(r14+r0)
	load	(r15+r0),r13
	load	(r14+r0),r16
; Jerry's wave ROM: the sine through $FFF1D200 and $F1D200
	movei	#$fff1d200,r17
	load	(r17),r18
	movei	#ROM_SINE,r17
	load	(r17),r19
; a register: D_MTXA written through $FFF1A108
	movei	#$fff1a108,r20
	movei	#$f1c000,r21
	store	r21,(r20)
; main RAM: a long word through $FF004000, a word through $AA004004
	movei	#$ff004000,r22
	store	r1,(r22)
	movei	#$aa004004,r23
	storew	r5,(r23)
	movei	#$4000,r24
	load	(r24),r25
	load	(r22),r26
	loadw	(r23),r27
	movei	#D_CTRL,r30
	moveq	#0,r31
.stop	store	r31,(r30)
	jr	.stop
	nop
	END
