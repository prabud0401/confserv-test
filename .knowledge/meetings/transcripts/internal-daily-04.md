# Internal Daily Standup #4

**Category:** Internal Daily Standup  
**Source:** `Con Serv - Internal - daily 0.vtt`  
**Speakers:** Barath R. Bangalore, Fouzaan Mohammed Hussain, Prabudeva Udayasooriyan, Sasindu Sandakalum  
**Duration:** 00:13 - 47:12  
**Segments:** 617

---

### Prabudeva Udayasooriyan [00:13]

I said, do I? Listen.

### Fouzaan Mohammed Hussain [00:15]

I had probably one.

### Sasindu Sandakalum [00:16]

Hi, first I'm over there.

### Fouzaan Mohammed Hussain [00:18]

I said no.

### Sasindu Sandakalum [00:32]

So... I think Hande been. Some changes, but yesterday when we check in these branches, we couldn't see any updates. So Fouzaan, did she commit or not?

### Fouzaan Mohammed Hussain [00:57]

She did commit on another branch, not on the main branch, and then I took that branch and made further more changes on it.

### Sasindu Sandakalum [01:02]

Baum. What is the name of that branch?

### Fouzaan Mohammed Hussain [01:09]

It was admin something, admin portal or something on the front

### Prabudeva Udayasooriyan [01:09]

Who?

### Fouzaan Mohammed Hussain [01:12]

end, I guess.

### Sasindu Sandakalum [01:15]

So, she worked on admin side.

### Fouzaan Mohammed Hussain [01:19]

I guess, yeah.

### Sasindu Sandakalum [01:22]

So what do you need to her? Did you work on backend? And if you do...

### Fouzaan Mohammed Hussain [01:29]

both the back end and front end.

### Sasindu Sandakalum [01:33]

So.

### Fouzaan Mohammed Hussain [01:34]

Admin client flow is the one by her and then the other one is for me.

### Sasindu Sandakalum [01:38]

Mhm. And what is your branch?

### Fouzaan Mohammed Hussain [01:45]

The BEO redesign that one.

### Sasindu Sandakalum [01:48]

It's related to the client front end, right?

### Fouzaan Mohammed Hussain [01:52]

Both the client front end as well as the admin one, both the one side.

### Sasindu Sandakalum [01:56]

Yeah, that's mean you guys split your task or you did something that she already created or you refine the things that she created or you split this task and you did some part of components and she did. Some.

### Fouzaan Mohammed Hussain [02:17]

So what basically happened was over the weekend we were supposed to work on something parallelly, and then I was working on the back end for it and she was working on the front end.

### Sasindu Sandakalum [02:25]

Mhm.

### Fouzaan Mohammed Hussain [02:27]

But then she got a little burnt out over the weekend, so she did put something through, but then she wasn't available for the rest of the day. And then we had a demo in the evening. So I just took the code and I made changes and I made it such that it meets

### Sasindu Sandakalum [02:37]

Mhm.

### Fouzaan Mohammed Hussain [02:41]

the client's expectation by somewhat and then I just put it through the front end as well.

### Sasindu Sandakalum [02:48]

Okay, then how is the progress? What kind of functionalities now we can show to client? I mean in the working stage.

### Fouzaan Mohammed Hussain [02:59]

So it's pretty much everything's there. I guess we need to just map out with Delphi now and go through how it is in Delphi and what fields are we missing and how it's over there. And then I'm a little bit confused on the flow as well with the client as well. The client was a little confused on the

### Sasindu Sandakalum [03:14]

But.

### Fouzaan Mohammed Hussain [03:18]

flow as well on how it's going to be. A little bit, not sure on or there, but initially I just followed the initial mirror flow document and just kept that as a single source of throat.

### Sasindu Sandakalum [03:29]

Right, but initially... We discussed about this front end layout and there should be a two columns layout. three to one ratio, one for the extraction details, sorry, three for the extractions details and these kind of thing and the one for the

### Fouzaan Mohammed Hussain [03:47]

Mhm.

### Sasindu Sandakalum [03:52]

original source document and this. Do we have that capability in here?

### Fouzaan Mohammed Hussain [03:55]

Mhm. No, we don't have that implemented yet.

### Sasindu Sandakalum [04:00]

Right, then, first of all, I think we need to... see that layout part in the front-end side. And in the back-end side, you told that you are working on email.

### Fouzaan Mohammed Hussain [04:11]

Mhm. Yep, ingestion.

### Sasindu Sandakalum [04:19]

injection part and this emails contain several kind of attachments.

### Fouzaan Mohammed Hussain [04:20]

Mm-hmm. The audits. Mhm.

### Sasindu Sandakalum [04:27]

So we need to have a proper extraction method to get these details.

### Fouzaan Mohammed Hussain [04:30]

Yep.

### Sasindu Sandakalum [04:34]

So what kind of extraction method? You are going to use senior?

### Fouzaan Mohammed Hussain [04:40]

It's just mapping out with the what you call for the email subject for now and

### Sasindu Sandakalum [04:41]

The.

### Fouzaan Mohammed Hussain [04:45]

then we're going to pass out through with an LLM for the email context and the data.

### Sasindu Sandakalum [04:51]

Yeah, now let's think there are three or more than PDF pages. Then how we extract these details without

### Fouzaan Mohammed Hussain [04:57]

Mhm.

### Sasindu Sandakalum [05:00]

hallucinations and these kind of things.

### Fouzaan Mohammed Hussain [05:04]

We'll have to put the prompts through Andrew.

### Sasindu Sandakalum [05:09]

No, actually, we had a debating agent that we created so far and it has that capability to go and check and debate what they extracted,

### Fouzaan Mohammed Hussain [05:14]

Mhm. Mm.

### Sasindu Sandakalum [05:22]

whether it is correct or not with other agents. and then get the final decision by the third agent. So there are three agent multi-system and two agents are debating while extracting

### Fouzaan Mohammed Hussain [05:35]

Mhm.

### Sasindu Sandakalum [05:38]

these details and one agent final split get the decision what actually they bring and what. actually need to be shown in the front end as extractions.

### Fouzaan Mohammed Hussain [05:50]

Okay.

### Sasindu Sandakalum [05:52]

So you will able to use that one also and I will able to provide a little

### Fouzaan Mohammed Hussain [05:53]

Mhm.

### Sasindu Sandakalum [06:00]

refinement for that in the new papers I saw, research papers I saw there is a RLM model and pandemic RLM agent. we can implement to the debating agents. So they will be able to create a REPL environment inside their context and they will be able to do these extractions effectively. And you can use that method and you need

### Fouzaan Mohammed Hussain [06:26]

Mhm.

### Sasindu Sandakalum [06:29]

to create that. 3 to 1 ratio layout and what are the confusions part you mentioned here in the flow? Can you describe it further?

### Fouzaan Mohammed Hussain [06:40]

In. In the flow for the changes parts and all of that,

### Sasindu Sandakalum [06:43]

CJ.

### Fouzaan Mohammed Hussain [06:45]

I just want to assure that what's put through over here, it's correct because I felt like the client was a little confused over there as well. The flow.

### Sasindu Sandakalum [06:55]

Yeah, we had a two or three meetings and in those meetings we clarify the flow and design this mirror flow.

### Fouzaan Mohammed Hussain [07:05]

Mhm.

### Sasindu Sandakalum [07:06]

And if you have this kind of confusions, can you mention and then we can. Uh, check with which parts need to be modified in the win.

### Fouzaan Mohammed Hussain [07:16]

No, I initially I just kept me the mirror flow as the single source of truth and I followed that,

### Sasindu Sandakalum [07:21]

Mhm.

### Fouzaan Mohammed Hussain [07:23]

but then the prototype as it was at the stage wasn't like abiding, yeah.

### Sasindu Sandakalum [07:27]

K. Can you show us some journey with examples?

### Fouzaan Mohammed Hussain [07:32]

All right, I'll just pull that up. Just a second.

### Sasindu Sandakalum [07:42]

Yeah.

### Prabudeva Udayasooriyan [07:47]

Yeah.

### Sasindu Sandakalum [07:59]

I have put that requirement list of the last meeting, client meeting,

### Fouzaan Mohammed Hussain [08:02]

Mhm.

### Sasindu Sandakalum [08:05]

and you can see it yesterday I put it.

### Prabudeva Udayasooriyan [08:27]

Yeah, Sasindu, where did you go?

### Fouzaan Mohammed Hussain [08:31]

So initially for the intro email, so where do we put through the intro

### Sasindu Sandakalum [08:32]

No, ended. Mhm.

### Fouzaan Mohammed Hussain [08:35]

email? Like where do we? get that through. That's something I was a little confused on as well. Like we already have something to send

### Sasindu Sandakalum [08:43]

OK, confusion #1, yeah.

### Fouzaan Mohammed Hussain [08:44]

the email, but then we don't have something like from stage zero, we don't have something. We have from stage one, we have something to send the email from.

### Sasindu Sandakalum [08:54]

Right, so normally similar to the sales, there will be a email and they will provide that context to the email and to that email we need to extract these details for the level one. Process.

### Fouzaan Mohammed Hussain [09:15]

No, I don't think you got me in the flow. Can you go back to the flow?

### Sasindu Sandakalum [09:22]

Nothing. Okay.

### Fouzaan Mohammed Hussain [09:24]

So these first two stages, how are we going through over there? We have the email generation link like the temporary link generation on over there and all of that is in place, but then we are not calling that as such anywhere in the front end.

### Sasindu Sandakalum [09:40]

Let's send data and rules for intro emails. I need an email to send the parameters, agendas from a customer, send them to the template to organize their ports. I think we gave answer for this word, right?

### Barath R. Bangalore [10:07]

Sorry, say that again, which, which, which step? Send the second step, is it?

### Prabudeva Udayasooriyan [10:16]

Yes.

### Fouzaan Mohammed Hussain [10:16]

The 1st and the second step together.

### Barath R. Bangalore [10:20]

What is the question? I'm sorry.

### Fouzaan Mohammed Hussain [10:22]

So we have the email generation on the back end, or like it will generate the, what do you call, the link for the client to get on the portal with the context, but then we don't have anywhere in the flow where we are actually calling it like in a user flow where we are actually calling that back end to send it through. Like how is the client actually going to get the intro email and what? part in the process are we actually sending them.

### Barath R. Bangalore [10:47]

So, similar thing, so that's where I think this is where, OK, just as a high level, right? Sasindu, Prabudeva, Fouzaan,

### Fouzaan Mohammed Hussain [10:53]

Mhm.

### Barath R. Bangalore [10:54]

this logic needs to be very, very similar to the sales process. So similar to how in the sales process, you know, where... Okay, so think through that where in the Sales, right? So. Oh, what's a good way to explain? Let me just think through for a second. What we need is, in the beginning, we need some a process where all the the confirmed contracts.

### Fouzaan Mohammed Hussain [11:28]

Mhm.

### Barath R. Bangalore [11:29]

from Delphi come into the portal to say these are the signed contracts.

### Fouzaan Mohammed Hussain [11:36]

Mhm.

### Barath R. Bangalore [11:37]

Remember Ileana talked about it on Monday, this, once it's signed,

### Fouzaan Mohammed Hussain [11:39]

Yep.

### Barath R. Bangalore [11:40]

it's in the system, so we need to find out the API for that and pull that in, so now there. Then the contract signed to the send email, right? So in between that, we'll have a process where all the contracts are signed. It's in a holding area.

### Fouzaan Mohammed Hussain [11:53]

Mmh.

### Barath R. Bangalore [11:54]

So we need to think through that where we kept in a signed contracts and there they go in. They want to initiate that, right? So then they can then initiate the email there. What that email, when they initiate that email, that email needs to be sent to the inbox. Of the contract, the conference service person.

### Fouzaan Mohammed Hussain [12:16]

Okay.

### Barath R. Bangalore [12:17]

And and uh, CCing. Did we, we haven't asked for that new email yet, right? Conference services at Highgate. com.

### Fouzaan Mohammed Hussain [12:26]

No, not yet.

### Barath R. Bangalore [12:26]

Listen to Prabudeva.

### Fouzaan Mohammed Hussain [12:28]

Okay.

### Barath R. Bangalore [12:28]

Oh shoot, I should have asked that to CJ. Okay, I'll send a note. So we'll CC that. So then this conference service person has this email already and Sasindu, this is where we have to use grid line as well. So, they'll need a like a template similar to how the E customer current in the sales process they get that proposal right. Same way, they need to get that initiation email, not a proposal now, but the initiation email.

### Fouzaan Mohammed Hussain [12:56]

Mhm.

### Barath R. Bangalore [12:57]

template, they fill in all the information and then there's a link already in there to say, dear customer, here's the information on the thing, you know, welcome, I'm your conference service person, there's already a template for that I think they sent us in an email.

### Fouzaan Mohammed Hussain [13:12]

Okay.

### Barath R. Bangalore [13:12]

That gets generated here in this step. And that email is sent to the person, they send it, they copy the conference service email. That's how the, you know, that our tool knows the email has been sent to the customer.

### Prabudeva Udayasooriyan [13:26]

OK, alternate, alternate Bharath, so we send to the conference service

### Fouzaan Mohammed Hussain [13:27]

Okay.

### Prabudeva Udayasooriyan [13:31]

person, he send the email to the their client.

### Barath R. Bangalore [13:35]

Correct.

### Prabudeva Udayasooriyan [13:36]

Mmh.

### Barath R. Bangalore [13:36]

and the CC the conference service email. You know that new email we're going to

### Prabudeva Udayasooriyan [13:38]

Ohh.

### Barath R. Bangalore [13:41]

create for the bot.

### Prabudeva Udayasooriyan [13:41]

Okay, so we also receive, they also receive, and that time we need to know, okay, this send to the client.

### Barath R. Bangalore [13:48]

Correct. And then in our first step when the

### Prabudeva Udayasooriyan [13:49]

OK, next.

### Barath R. Bangalore [13:51]

client comes in, they can see the on the right.

### Prabudeva Udayasooriyan [13:56]

Mm.

### Barath R. Bangalore [13:57]

The email thread.

### Prabudeva Udayasooriyan [14:01]

Email thread.

### Barath R. Bangalore [14:03]

actually email thread, right? Then that thread needs to keep going up and down. If as more emails are sent back and forth, they can see that email thread.

### Prabudeva Udayasooriyan [14:11]

Okay, okay. The.

### Sasindu Sandakalum [14:14]

Okay, let's again come to that question. You are asked about this, how we send the link and after how they redirect to our portal. Am I correct, Fouzaan?

### Fouzaan Mohammed Hussain [14:28]

Mmh.

### Sasindu Sandakalum [14:29]

Right, so the we can create a one-time links through the.

### Fouzaan Mohammed Hussain [14:34]

It's already in place. Yeah, the backend is in place for that.

### Sasindu Sandakalum [14:37]

Yeah.

### Fouzaan Mohammed Hussain [14:38]

We are generating one-time links already.

### Sasindu Sandakalum [14:41]

Okay, then we send the one-time link, they click it,

### Fouzaan Mohammed Hussain [14:44]

Yeah.

### Sasindu Sandakalum [14:45]

and when they come to the systems, so we should have a method to create that user account for them and with very less clicks because that user is...

### Fouzaan Mohammed Hussain [14:57]

Mhm.

### Sasindu Sandakalum [14:58]

important. That's why we send in this email. So we should not directly ask everything when they come to there. Then if they are busy persons, they don't like to fill forms and these kind of things. They want to focus on what they actually want. So we need to. Create our flow in that way, right?

### Fouzaan Mohammed Hussain [15:20]

Correct.

### Prabudeva Udayasooriyan [15:22]

Yeah, Sasindu, in that part, can you give a give me a context of the about the client?

### Barath R. Bangalore [15:29]

When you say context, what do you mean by that?

### Prabudeva Udayasooriyan [15:32]

Uh, the client, I mean, the the actor, I mean, the their client, uh, who's going to use the link and come.

### Barath R. Bangalore [15:41]

Ah, so, so similar to this, so just as a high level again, right?

### Prabudeva Udayasooriyan [15:44]

Mm.

### Barath R. Bangalore [15:45]

I go back to the sales, because so in the sales process at the

### Prabudeva Udayasooriyan [15:47]

No. Mm.

### Barath R. Bangalore [15:48]

moment, we are actually signing, you know, we send a proposal to the client, correct?

### Prabudeva Udayasooriyan [15:53]

Mhm.

### Barath R. Bangalore [15:54]

What we haven't got to in the sales process yet is once we send the proposal,

### Prabudeva Udayasooriyan [15:58]

Mm.

### Barath R. Bangalore [15:58]

that's just a proposal. They haven't accepted it. In the sales,

### Prabudeva Udayasooriyan [16:00]

Mhm.

### Barath R. Bangalore [16:02]

the next step is we have to go to the next step where they finally go to

### Prabudeva Udayasooriyan [16:02]

Yes.

### Barath R. Bangalore [16:06]

contract, because not all of them are going to

### Prabudeva Udayasooriyan [16:08]

Mm.

### Barath R. Bangalore [16:08]

contract, right? Some of them are just going to say, no,

### Prabudeva Udayasooriyan [16:10]

Yes.

### Barath R. Bangalore [16:12]

it's a turn, we don't want, it's too much. The dates don't work, whatever. I found another deal, whatever, right?

### Prabudeva Udayasooriyan [16:17]

Yes.

### Barath R. Bangalore [16:18]

So that whole sequence, we also have to finish in the sales process for Adi.

### Prabudeva Udayasooriyan [16:23]

Okay.

### Barath R. Bangalore [16:24]

Then, say, after 10 contacts with proposals sent out, one agree to it. OK, for example, then that's when we know it's gone as a

### Prabudeva Udayasooriyan [16:29]

Mm.

### Barath R. Bangalore [16:33]

contract.

### Prabudeva Udayasooriyan [16:35]

Mm.

### Barath R. Bangalore [16:36]

It's that same customer now we're taking to the next level in this conference service to execute for the event.

### Prabudeva Udayasooriyan [16:43]

You went.

### Barath R. Bangalore [16:45]

So it's the same customer, really.

### Prabudeva Udayasooriyan [16:47]

Yeah, same customer.

### Barath R. Bangalore [16:47]

It's just that in a different stage.

### Sasindu Sandakalum [16:49]

Okay, about the quick collection. Now, Prabudeva creating that account merging

### Prabudeva Udayasooriyan [16:49]

Mm. Ohh.

### Sasindu Sandakalum [16:55]

things and the fundamental of this thing is related to customers, right?

### Prabudeva Udayasooriyan [16:56]

Ohh.

### Barath R. Bangalore [17:02]

Correct.

### Sasindu Sandakalum [17:03]

Okay, then that customer is already in the

### Barath R. Bangalore [17:06]

Correct.

### Sasindu Sandakalum [17:07]

Delphi if it's come through the Sales project, but

### Barath R. Bangalore [17:11]

Everyone 100% of them will come through the sales. If it, oh, sorry, sorry.

### Sasindu Sandakalum [17:14]

Mm-hmm.

### Prabudeva Udayasooriyan [17:14]

Mm.

### Barath R. Bangalore [17:15]

Not right now, because there are other sources that come in. You can see the currently only emails that come into the sales email will be sent through our sales process.

### Prabudeva Udayasooriyan [17:24]

Who?

### Barath R. Bangalore [17:25]

There's electronic methods. We have to go to that next, right?

### Sasindu Sandakalum [17:25]

Mm. Yeah.

### Barath R. Bangalore [17:28]

Electronic channels. So, but but 100% of all inbound requests and proposals are in Delphi.

### Sasindu Sandakalum [17:37]

Right, so now if that person or persons are not in the Delphi, we should need to create that one first when they click that link.

### Barath R. Bangalore [17:51]

No, no, they will, we don't need to, the client will clear it.

### Sasindu Sandakalum [17:55]

Yeah, yeah.

### Barath R. Bangalore [17:57]

The I mean the hotel, the hotel team will the sales team will create it in Delphi.

### Sasindu Sandakalum [18:04]

for that process, how that automation is working. Oh, it's a manual process. Oh. Semi Automate or the full Automate.

### Barath R. Bangalore [18:13]

Well, the idea is to get to 100%, 100% of all contracts or proposals in Delphi should come through OSCAR. That's the goal. But the moment we're taking step by step.

### Sasindu Sandakalum [18:25]

All right, now.

### Prabudeva Udayasooriyan [18:26]

So, in that some of they have the account in the Del Pi in some of want.

### Barath R. Bangalore [18:31]

No, no, 100. So no, no, 100% of the accounts are in Delphi.

### Prabudeva Udayasooriyan [18:34]

Mm.

### Barath R. Bangalore [18:35]

Some are created by Automation, some are created by manually.

### Prabudeva Udayasooriyan [18:36]

Help on. Okay.

### Sasindu Sandakalum [18:43]

Right. In some case, in some reason, if that person is not in Delphi, then...

### Barath R. Bangalore [18:52]

No, no, no, that's not the that won't happen.

### Prabudeva Udayasooriyan [18:54]

They will be, yeah.

### Sasindu Sandakalum [18:55]

That won't happen. Okay, right. Then Fouzaan, you no need to think about that. You just only have to send the link and

### Barath R. Bangalore [19:01]

Yeah.

### Fouzaan Mohammed Hussain [19:02]

Mmh.

### Sasindu Sandakalum [19:04]

that link is sent to the email. That email must in the Delphi. I mean, there should be a person related to that email in Delphi.

### Fouzaan Mohammed Hussain [19:13]

Yeah.

### Sasindu Sandakalum [19:14]

Then you no need to consider about that thing, right? You just want to send the link and when they click.

### Fouzaan Mohammed Hussain [19:18]

Yep. We can put up our Automation for that as well, I guess.

### Sasindu Sandakalum [19:22]

For what Automation?

### Fouzaan Mohammed Hussain [19:23]

In this. Like when it gets, when the contract gets through there, we can just fetch the email and we can, instead of us manually sending the email, it will just automatically generate the link and send it through.

### Barath R. Bangalore [19:36]

Mm.

### Sasindu Sandakalum [19:36]

It's it needs to be automatic, right?

### Fouzaan Mohammed Hussain [19:38]

Yeah.

### Prabudeva Udayasooriyan [19:40]

Anyway, see, in this we received the signed contract, so in that contract will the contract will have the client which is the account details and the signed period dots kind of things also will be there, so we then we process. And we, in an email, we send the link with the other details to the Kasun person, and then he sent to the client,

### Barath R. Bangalore [20:09]

Adi.

### Prabudeva Udayasooriyan [20:09]

so the client clicked the link, he navigate into the Kasun portal, so he already he can he come to the portal. He can see what the data have been assigned by the hotel to him, right?

### Sasindu Sandakalum [20:28]

Yes, and if these 100% of these users are already in Delphi, that means these details are in our sales portal also, right Barath?

### Barath R. Bangalore [20:44]

I'm sorry, say that 100% word. I missed that part. Sit again.

### Sasindu Sandakalum [20:47]

If 100% of these clients are already in Delphi, I mean, the details related to these clients are already in our sales portal also, right?

### Barath R. Bangalore [21:00]

Not 100%. See, yeah. So let's assume for now 50-50.

### Prabudeva Udayasooriyan [21:01]

No, not 100%, yeah.

### Barath R. Bangalore [21:04]

So 50% come from sales portal and 50% come manually and 100% in Delphi.

### Prabudeva Udayasooriyan [21:10]

Hmm.

### Barath R. Bangalore [21:10]

So in Delphi, 50% could be from the portal.

### Sasindu Sandakalum [21:14]

Right. Then, Fouzaan, you need to get these details from the Delphi because Delphi can be taken as a source of truth in here using API.

### Fouzaan Mohammed Hussain [21:24]

Mm-hmm.

### Sasindu Sandakalum [21:25]

You can grab that details and show it in the portal as a first step with the email thread. So, Barath, in this area, in this section, as an email thread, we are only showing the email thread related to confirm service. O, if we have a history which come from sales, should we show that?

### Barath R. Bangalore [21:50]

No, no. Correct, we don't need to. We only in this case, maybe for the next stage we can do that, Sasindu. But for this stage, that's a great point actually, I didn't think of it.

### Sasindu Sandakalum [21:57]

Okay.

### Barath R. Bangalore [21:59]

I think later on we can do that. We have to connect it because we have to, because we know the meeting ID and all that stuff, right? So because at the moment we're only creating the proposal,

### Sasindu Sandakalum [22:06]

Mm.

### Barath R. Bangalore [22:07]

we're not creating the contract yet.

### Sasindu Sandakalum [22:10]

Right.

### Prabudeva Udayasooriyan [22:10]

Mm.

### Barath R. Bangalore [22:11]

So, we'll get there slowly.

### Prabudeva Udayasooriyan [22:11]

So, in OK. Yeah, so in that, let's say this is the client.

### Sasindu Sandakalum [22:14]

Okay.

### Prabudeva Udayasooriyan [22:19]

And these are the details of that Viera, right?

### Barath R. Bangalore [22:19]

Mhm. Mhm.

### Prabudeva Udayasooriyan [22:23]

For that client.

### Barath R. Bangalore [22:25]

Correct.

### Prabudeva Udayasooriyan [22:27]

These are the only details, yeah.

### Barath R. Bangalore [22:29]

So, that's this brings up a good point though, so we need to make a note on this somewhere.

### Prabudeva Udayasooriyan [22:35]

And also Bharath, see if you are directly solving it to the client, if there is anything change need to be happen, he can also do now.

### Barath R. Bangalore [22:44]

No, no, no, we don't want to, I don't know that, I don't know the answer to that yet, to be honest, because we may need.

### Prabudeva Udayasooriyan [22:49]

Let's say for the hospitality, this is given by the hotel, they may market it to hospitality industry. If any changes for the Mariotto internal disease, like let's say example, this is not hospitality, this is travel based, so they can change and just think.

### Barath R. Bangalore [23:06]

No, no, I don't know if that's because this is an internal system. We don't want the customer to see what information we have about them.

### Prabudeva Udayasooriyan [23:14]

OKOK, so.

### Barath R. Bangalore [23:15]

You know what I mean? It's so we shouldn't, we can talk about that at a phase five, maybe right? Don't do that yet,

### Prabudeva Udayasooriyan [23:23]

Okay. Okay.

### Barath R. Bangalore [23:24]

but for the phase one way we need to do is if...

### Prabudeva Udayasooriyan [23:27]

Mm.

### Barath R. Bangalore [23:28]

So before we send the email out, say, let's use this example, there's three managed internationals as a thing, correct?

### Prabudeva Udayasooriyan [23:34]

Mhm.

### Barath R. Bangalore [23:37]

We need to actually say, because at the moment we're going through in phases, right? Say, because we're not doing all at once,

### Prabudeva Udayasooriyan [23:44]

Mm.

### Barath R. Bangalore [23:46]

right? So tomorrow, we when May and June or May, sorry,

### Prabudeva Udayasooriyan [23:47]

Yeah.

### Barath R. Bangalore [23:50]

when we go live, we may have these three Marriots.

### Prabudeva Udayasooriyan [23:51]

Mm. Mm.

### Barath R. Bangalore [23:55]

So, the cost, the salesperson, or the conference service person, sorry.

### Prabudeva Udayasooriyan [24:00]

Mhm.

### Barath R. Bangalore [24:00]

We need a process for them to merge this into one, give them the option to merge it into one thing,

### Prabudeva Udayasooriyan [24:05]

Mm.

### Barath R. Bangalore [24:07]

and then send the email out to the customer.

### Prabudeva Udayasooriyan [24:11]

Mm. Yeah, so when the customer comes, see, correct, like a given name of him, right?

### Barath R. Bangalore [24:15]

We'll just need to think through that. So give them the option because they would have set up the contract, you know, in things. So we need to make sure where they set it up and let them know. Say they set it up in Marriott, the third option. I'm just picking it up. For example,

### Prabudeva Udayasooriyan [24:31]

Who?

### Barath R. Bangalore [24:32]

say they pick it up in the third one for Marriott International,

### Prabudeva Udayasooriyan [24:33]

Mm.

### Barath R. Bangalore [24:35]

not the 1st or the second one. Okay.

### Prabudeva Udayasooriyan [24:36]

Mm. Mhm.

### Barath R. Bangalore [24:39]

We should put a note in there and say, hey, listen, there's three married internationals here. Should we merge all together?

### Prabudeva Udayasooriyan [24:43]

Mm. Hmm.

### Barath R. Bangalore [24:46]

And they say yes, they can then we can merge it and then all the contacts, everything's in one place and then they can send the email out.

### Prabudeva Udayasooriyan [24:52]

Yes.

### Barath R. Bangalore [24:54]

So, okay, but one other thing just before I take a step back, because now that we are probably there by

### Prabudeva Udayasooriyan [24:58]

Mm.

### Barath R. Bangalore [24:59]

helping Fouzaan as well. So, how should we divide the work? Who should,

### Prabudeva Udayasooriyan [25:00]

Who?

### Barath R. Bangalore [25:02]

like, what are the components, front end and back end, correct? Or is there one more?

### Fouzaan Mohammed Hussain [25:07]

No, it's just front-end and back-end now.

### Barath R. Bangalore [25:07]

Mhm. Okay, who is the best to do both, either one? How do we, how should we split up the work, I guess?

### Prabudeva Udayasooriyan [25:17]

This is front-end backend only you're saying this we don't have automation

### Fouzaan Mohammed Hussain [25:17]

Amna.

### Prabudeva Udayasooriyan [25:22]

because we have to process the incoming contract.

### Fouzaan Mohammed Hussain [25:25]

Yeah, it's a part of the backend in a way, I guess, yeah.

### Prabudeva Udayasooriyan [25:28]

Ohh.

### Fouzaan Mohammed Hussain [25:29]

The Automation is a part of the back end as well.

### Barath R. Bangalore [25:32]

So how should we split that up?

### Fouzaan Mohammed Hussain [25:37]

I'm comfortable with the back end if probably work and take up on the front-end side since we've been.

### Barath R. Bangalore [25:43]

Yeah, that's something that works right, Prabudeva.

### Prabudeva Udayasooriyan [25:43]

Mm. Yeah, Bharath, anything for me?

### Barath R. Bangalore [25:47]

Okay. Okay, so then we'll cut down on, we'll divide into the tasks and then

### Prabudeva Udayasooriyan [25:48]

Mm.

### Barath R. Bangalore [25:51]

we'll think through that. Okay, good. Sorry, go ahead then.

### Prabudeva Udayasooriyan [25:53]

Yeah.

### Barath R. Bangalore [25:54]

Ask your questions please. Just want to make sure that we don't, because Sasindu you were asking questions about telling Fouzaan, right? So just make sure, probably they will take the front end and he'll just work on the back end.

### Sasindu Sandakalum [26:05]

Okay, well, so Fouzaan, please go to the mirror flow.

### Fouzaan Mohammed Hussain [26:11]

Mhm.

### Sasindu Sandakalum [26:14]

Right now after emails and then the user come to the portal, up to that part,

### Prabudeva Udayasooriyan [26:19]

Mm.

### Fouzaan Mohammed Hussain [26:19]

Hmm.

### Sasindu Sandakalum [26:20]

have we done?

### Fouzaan Mohammed Hussain [26:22]

Yep.

### Sasindu Sandakalum [26:23]

Okay, then after that show me the front end related part.

### Fouzaan Mohammed Hussain [26:29]

Prabudeva, can you just go back to the client portal mockup? Thank for.

### Sasindu Sandakalum [26:39]

Not admin plan.

### Fouzaan Mohammed Hussain [26:42]

Line. This is where he lands.

### Sasindu Sandakalum [26:45]

Okay, then they will land here. Then we add this need to be a

### Fouzaan Mohammed Hussain [26:49]

Yep.

### Sasindu Sandakalum [26:51]

three-column layout. And now we have discussed about it. So over there, you have read that it is the task number one. And after the... Select the relevant things, then what? All these are functional or just front-end only.

### Prabudeva Udayasooriyan [27:22]

This, in a reminder, this is not using actual database connection, just a default SQL right now, Fouzaan.

### Fouzaan Mohammed Hussain [27:31]

Yeah, yeah, it's an SQL database. It's a dump, like a local database,

### Sasindu Sandakalum [27:33]

Oh. The.

### Prabudeva Udayasooriyan [27:36]

Mhm.

### Sasindu Sandakalum [27:36]

Yeah, yeah, it's okay, but is it functional?

### Fouzaan Mohammed Hussain [27:36]

file-based. Yeah, it is. I mean, this is a mock one, so it's not actually saving the data.

### Prabudeva Udayasooriyan [27:49]

Okay. You sent me or lost it, yeah?

### Sasindu Sandakalum [28:02]

Right now after at that agenda and the PDF for the presentation or anything, when they click continue button in the next page,

### Prabudeva Udayasooriyan [28:11]

Mm.

### Sasindu Sandakalum [28:12]

we need to do that extractions and showing these things right for the review.

### Prabudeva Udayasooriyan [28:18]

Well, I can show you. Let me give me a second. I download that sample.

### Sasindu Sandakalum [28:23]

And then, no, no problem. I just want to know, is that part working or not?

### Prabudeva Udayasooriyan [28:26]

Mm. Liking Fouzaan.

### Barath R. Bangalore [28:33]

Good.

### Fouzaan Mohammed Hussain [28:33]

Yeah, oh, the extraction part, you mean?

### Barath R. Bangalore [28:35]

Bye.

### Sasindu Sandakalum [28:36]

Yeah.

### Prabudeva Udayasooriyan [28:36]

This one.

### Fouzaan Mohammed Hussain [28:37]

Yeah, it's extracting. It's extracting from PDFs.

### Sasindu Sandakalum [28:41]

Mhm. I think this PDF you need to be a static fixed to the right side and the

### Fouzaan Mohammed Hussain [28:56]

Yep.

### Prabudeva Udayasooriyan [28:56]

Mm.

### Sasindu Sandakalum [28:57]

scrollable layer should be the center layer.

### Prabudeva Udayasooriyan [29:05]

Yeah, I work on that.

### Sasindu Sandakalum [29:07]

Right after that. It's pretty speed. Is it surely using a little more different method?

### Fouzaan Mohammed Hussain [29:16]

No, no, it's just rule-based right now. We have got an LLM thingy over there as well, but then we didn't put the token through over there with OpenAI instead.

### Sasindu Sandakalum [29:25]

Now it's now it's just using what? Just mock up. Okay, okay, okay,

### Prabudeva Udayasooriyan [29:25]

It is just mock-up.

### Fouzaan Mohammed Hussain [29:27]

Yeah, it's just mock-up right now. Yeah, yeah.

### Sasindu Sandakalum [29:29]

that's why I asked. So we need to create that part, okay?

### Fouzaan Mohammed Hussain [29:34]

Yeah, it's there. It's created. We just need the token. That's all.

### Prabudeva Udayasooriyan [29:37]

Yeah, for that, Sasindu told you, right, make sure to use the debating one also,

### Sasindu Sandakalum [29:38]

OK to you.

### Fouzaan Mohammed Hussain [29:39]

This one. Debating agent, we have.

### Prabudeva Udayasooriyan [29:43]

right, to, yeah, to reduce the...

### Sasindu Sandakalum [29:45]

Okay.

### Barath R. Bangalore [29:45]

No, no, but here's the thing that one other thing I thought to mention is like, you know, so do you have a copy of the BEO by any chance? Can you just pull it up?

### Prabudeva Udayasooriyan [29:52]

Yes.

### Barath R. Bangalore [29:55]

So this screen needs to be in a very similar to the BO thing.

### Prabudeva Udayasooriyan [30:02]

View this right?

### Barath R. Bangalore [30:04]

Yeah, this BO, this is so we have to go to Delphi. and get all the different sections of the BU. You know, the setup, the audiovisual, the engine, you know, these are all sections.

### Sasindu Sandakalum [30:15]

Mm.

### Prabudeva Udayasooriyan [30:24]

Yeah.

### Sasindu Sandakalum [30:25]

Yeah.

### Barath R. Bangalore [30:26]

Scroll up.

### Sasindu Sandakalum [30:28]

Then I think we need to give the example BOs and identify what are the common areas. that can be captured.

### Barath R. Bangalore [30:37]

Correct. All see all these details. You can look at that BO2632, right?

### Sasindu Sandakalum [30:38]

Ohh, all the possible.

### Barath R. Bangalore [30:41]

You can use that to pull the details. And all in this example, you can get all the list of all the BO numbers and see what are the, these are the all these sections you see here have to replace that.

### Sasindu Sandakalum [30:53]

Mm.

### Barath R. Bangalore [30:54]

We have to have it in front, sorry.

### Sasindu Sandakalum [30:57]

Right. And these things need to be able to edit if they're required.

### Barath R. Bangalore [31:04]

No, not an input. It needs to be an input and because from here we write back. So this is the output now, right? So this we create this from the portal.

### Sasindu Sandakalum [31:16]

Okay, okay, okay.

### Barath R. Bangalore [31:16]

So, this is the so, and for the input in this in Delphi, there's options, this drop-down option. I don't know how it is, right? So, we, so here in the portal, we need to give for setup, right? We need to give them, I think there's setup options in Delphi. It's like a multiple choice. So those are the things that have you put in here.

### Sasindu Sandakalum [31:35]

Right, in the review section.

### Barath R. Bangalore [31:37]

Yeah.

### Sasindu Sandakalum [31:38]

Okay.

### Barath R. Bangalore [31:41]

Not in the review, in the input section, this because this that in here. This is the input for that BEO.

### Prabudeva Udayasooriyan [31:49]

The final one is the BU.

### Sasindu Sandakalum [31:50]

Yeah, yeah, yeah, yeah, that.

### Barath R. Bangalore [31:51]

But in the Delphi, there's options for those inputs. So we need to bring it from Delphi, the options. So then people have multiple choices they can pick here. You see what I mean?

### Sasindu Sandakalum [32:05]

Mm.

### Barath R. Bangalore [32:10]

Does it make sense?

### Prabudeva Udayasooriyan [32:12]

Okay, you mean like we have to extract the DL file one we can give the option to select from that.

### Barath R. Bangalore [32:19]

Correct.

### Prabudeva Udayasooriyan [32:21]

Ohh.

### Barath R. Bangalore [32:21]

This options here come from the Delphi based on the sections.

### Prabudeva Udayasooriyan [32:23]

Ohh.

### Barath R. Bangalore [32:25]

You see all the different sections in Delphi.

### Prabudeva Udayasooriyan [32:28]

Mm.

### Barath R. Bangalore [32:29]

From the BO, that sections have to be so ideally try and lay it out the same way so it's comfortable for them to use it. Do you see what I mean? Because they are used to a Delphi screen. So go into the Delphi screen and we can do this together probably, right? So the input they do in Delphi, it needs to mirror here.

### Prabudeva Udayasooriyan [32:50]

OK, hold on, that you mean the customer used to Delphi for?

### Barath R. Bangalore [32:55]

No, this conference service person.

### Fouzaan Mohammed Hussain [32:55]

No, no.

### Prabudeva Udayasooriyan [32:57]

Okay, but this is for the client customer.

### Sasindu Sandakalum [32:58]

Did.

### Barath R. Bangalore [33:00]

I know, but the thing is, sometimes you know they only they'll upload the the form.

### Prabudeva Udayasooriyan [33:05]

Ohh.

### Barath R. Bangalore [33:06]

And then the internal conference service person is going to go and review it, right? So they, so the look and feel needs to be exactly the same. No reason to duplicate it.

### Prabudeva Udayasooriyan [33:16]

Mhm.

### Barath R. Bangalore [33:16]

No reason for us to change that look and feel unless we are going to improve it.

### Prabudeva Udayasooriyan [33:20]

Mm.

### Barath R. Bangalore [33:20]

Is that what you mean?

### Sasindu Sandakalum [33:22]

Yeah, yeah, well, when we come to this client side,

### Prabudeva Udayasooriyan [33:22]

Yes.

### Sasindu Sandakalum [33:26]

it need to be a user-friendly and it need to be achievable in very less count of

### Prabudeva Udayasooriyan [33:27]

MM.

### Sasindu Sandakalum [33:33]

click, right? Because of these PC persons, they don't like to fill things and forms.

### Barath R. Bangalore [33:36]

Eric. Correct.

### Prabudeva Udayasooriyan [33:50]

No. Next P of preview. So, in this stage, they will see the B.O. The customer cease to be you.

### Barath R. Bangalore [34:14]

So, I mean, so you see this B.O. right? It's good, you have it like this,

### Prabudeva Udayasooriyan [34:16]

Mm.

### Barath R. Bangalore [34:18]

so then customer or the conference service, they should see everything in the same format.

### Prabudeva Udayasooriyan [34:25]

Hmm.

### Barath R. Bangalore [34:27]

Makes sense, and I'm probably even done you in the

### Prabudeva Udayasooriyan [34:28]

Yes.

### Barath R. Bangalore [34:30]

front end. I'll work with you on this, so this, so in the meantime, go and figure out which of the APIs calls we have to make for this.

### Prabudeva Udayasooriyan [34:39]

Hmm.

### Barath R. Bangalore [34:39]

So for next week, what I'm thinking, you know, this week we can get ready to at least get to a stage where we can actually have all the, not this screen, but the other screen, right? The input event detail screen.

### Prabudeva Udayasooriyan [34:52]

Mm.

### Barath R. Bangalore [34:52]

We should be able to pull. Yeah? This screen, yeah, we should be able to pull all the options to create the BEO from Delphi.

### Prabudeva Udayasooriyan [35:05]

But here in this often who update upload the customer upload the agenda, right?

### Barath R. Bangalore [35:05]

So, the... Yeah, so two options.

### Prabudeva Udayasooriyan [35:13]

So, we extract that and we display.

### Barath R. Bangalore [35:14]

No, no, so let me put, there's two options because the, you know, I'm just going in the order you showed me. Number first, option one is fill out form,

### Prabudeva Udayasooriyan [35:19]

Mm. Mhm.

### Barath R. Bangalore [35:22]

right? So if they fill out the form, then we should have all the options for

### Prabudeva Udayasooriyan [35:23]

Ohh.

### Barath R. Bangalore [35:25]

each of these sections from Delphi so they can fill it out.

### Prabudeva Udayasooriyan [35:28]

Mm. Mm.

### Barath R. Bangalore [35:30]

If they upload it, then we need to, if they upload the agenda,

### Prabudeva Udayasooriyan [35:32]

Mhm.

### Barath R. Bangalore [35:34]

then we have to be able to extract that.

### Prabudeva Udayasooriyan [35:37]

Mm.

### Barath R. Bangalore [35:37]

and put it into the Delpha BO agenda.

### Prabudeva Udayasooriyan [35:41]

Okay, actually matching one, yeah.

### Barath R. Bangalore [35:42]

You said me? Yeah, but it all looks the same. Either they are manually keyed in or they put it in.

### Prabudeva Udayasooriyan [35:46]

Yeah. Mm. Mm. Okay. So, in this stage, when we are extracting and displaying, we should be speed because it is the customer going to use, and also. When custom come to this point, he need to see the difference fastly, I mean very quick.

### Barath R. Bangalore [36:12]

Correct.

### Prabudeva Udayasooriyan [36:17]

So, in I would out.

### Sasindu Sandakalum [36:18]

So, the what is this?

### Barath R. Bangalore [36:18]

See all these sections.

### Prabudeva Udayasooriyan [36:20]

I would doubt in this we have a Word 10 document or something and we are going to update this one because I don't know the 20,000 I'm asking. Or else?

### Barath R. Bangalore [36:33]

So we have to, okay, so we have to replicate that BO look and feel, exactly. So we can take that template from the BO

### Prabudeva Udayasooriyan [36:39]

to the front end.

### Barath R. Bangalore [36:41]

thing, right, a blank one, and we know how the sections are,

### Prabudeva Udayasooriyan [36:43]

Ohh.

### Barath R. Bangalore [36:45]

it's already preset.

### Prabudeva Udayasooriyan [36:45]

Ohh.

### Barath R. Bangalore [36:47]

Then we need to fill in all the information in that thing, and so, because all these see like posters, account address, payment, all these things are, we need to have that as an input in the front end.

### Prabudeva Udayasooriyan [36:58]

Mm. Mm.

### Barath R. Bangalore [37:00]

And some of that may be a customer input, some of them could be, what do you call, conference service input.

### Prabudeva Udayasooriyan [37:07]

OK, and...

### Barath R. Bangalore [37:07]

So we need a log. So for next week's call, we should do a working session where we

### Prabudeva Udayasooriyan [37:12]

Mm.

### Barath R. Bangalore [37:13]

need a list of every field that needs to be filled and we can ask who fills what.

### Prabudeva Udayasooriyan [37:16]

Mhm. Mm.

### Barath R. Bangalore [37:22]

So it's either the customer is going to fill it, the hotel conference service is going to fill it, or a system generated.

### Prabudeva Udayasooriyan [37:28]

Ohh. Ohh.

### Barath R. Bangalore [37:31]

Okay, go up again and take your hand off the, go scroll up and stop, take your hand off your cursor. Mouse, sorry. So yeah, I'm getting dizzy here. So you know the date printed,

### Prabudeva Udayasooriyan [37:38]

Okay.

### Barath R. Bangalore [37:43]

that's a system generated one, correct? The PEO is a system generator.

### Prabudeva Udayasooriyan [37:44]

Yes. Yes.

### Barath R. Bangalore [37:47]

So there's three options. Customer Conference Service System.

### Prabudeva Udayasooriyan [37:50]

Mm. Mm.

### Barath R. Bangalore [37:56]

Right, we have to define all that in detail.

### Prabudeva Udayasooriyan [37:57]

Mm. Okay. And one more doubt from my side, this template won't be changed or it is changed depending on the auto.

### Barath R. Bangalore [38:09]

No, every hotel has a that BO template is a standard for Delphi. Every hotel BO is looks exactly the same. That's the beauty of it.

### Prabudeva Udayasooriyan [38:17]

Then, okay.

### Barath R. Bangalore [38:19]

Because if you go, that is, I'm saying Delphi. Tomorrow there's a new system, Delphi sister, right? That's different.

### Prabudeva Udayasooriyan [38:22]

Mm-hmm. Mmh.

### Barath R. Bangalore [38:25]

But for Delphi, every hotel that's using Delphi, it looks exactly the same. And it looks exactly the same for the

### Prabudeva Udayasooriyan [38:30]

Okay.

### Barath R. Bangalore [38:31]

last 30 years.

### Prabudeva Udayasooriyan [38:33]

Okay.

### Barath R. Bangalore [38:35]

But because I've seen this before.

### Prabudeva Udayasooriyan [38:35]

So, in this stage, yeah, so in this stage, we just can display a front-end site PDF only, but it is not an actual PDF, so when they submit the video at that time, we can send the actual PDF.

### Barath R. Bangalore [38:51]

No, so the idea is that this one will go to the conference services to approve, review and approve.

### Prabudeva Udayasooriyan [38:57]

That is PDF, right?

### Barath R. Bangalore [38:59]

No, no, just the front end. It can be a look and feel like this.

### Prabudeva Udayasooriyan [39:00]

Mm.

### Barath R. Bangalore [39:02]

It should be an invite, be able to amend it.

### Prabudeva Udayasooriyan [39:02]

Ahh. Okay, so when we are going to give a download the year also, you can download the PDF.

### Barath R. Bangalore [39:12]

No, this is just more for review. This is like a draft for them to review,

### Prabudeva Udayasooriyan [39:14]

Art. Okay, yeah.

### Barath R. Bangalore [39:16]

right? Then they submit the beer to the hotel. The hotel gets it.

### Prabudeva Udayasooriyan [39:21]

Mm.

### Barath R. Bangalore [39:22]

The hotel then goes back to the review screen input. And then they can make,

### Prabudeva Udayasooriyan [39:26]

Ohh.

### Barath R. Bangalore [39:26]

they accept or reject. So we need to think through how we do

### Prabudeva Udayasooriyan [39:27]

Ohh.

### Barath R. Bangalore [39:30]

that. And we don't have to do that for next week.

### Prabudeva Udayasooriyan [39:33]

Ohh.

### Barath R. Bangalore [39:34]

So we need a process to approve. or reject or change or send back saying this is not possible. Say they say they want the hollow square setup. I'm just picking it up. OK, again, you're not taking your hand off your mouse. So you see the hollow square setup.

### Prabudeva Udayasooriyan [39:47]

Mm. Yeah. Mm.

### Barath R. Bangalore [39:53]

Say the hotel doesn't have hollow square set up. I'm just making it up. I'm just in the case.

### Prabudeva Udayasooriyan [39:57]

Ohh.

### Barath R. Bangalore [39:59]

One is, okay, now let me put it another way. Because it's a dropdown, you won't have the option to choose in

### Prabudeva Udayasooriyan [40:03]

Ohh.

### Barath R. Bangalore [40:05]

the 1st place. But if there's an option to put notes and

### Prabudeva Udayasooriyan [40:07]

Mm.

### Barath R. Bangalore [40:08]

they ask for auto square setup.

### Prabudeva Udayasooriyan [40:10]

Yeah.

### Barath R. Bangalore [40:11]

Then the hotel can say no, we can't possible and then send a note back and then the customer should get an email or a message to say, hey,

### Prabudeva Udayasooriyan [40:17]

Mhm.

### Barath R. Bangalore [40:18]

you asked for HoloSquare setup. We can do it or we can't do it. Or if you can't do it, here's option B.

### Prabudeva Udayasooriyan [40:24]

Mm.

### Barath R. Bangalore [40:25]

So we need a communication method for that.

### Prabudeva Udayasooriyan [40:28]

Okay.

### Barath R. Bangalore [40:30]

Well, that's in the later state though, but for now I'll focus on... getting Delphi data as a drop-down option on the left in the review screen.

### Prabudeva Udayasooriyan [40:37]

Mm.

### Barath R. Bangalore [40:40]

So then they can choose all the different options and in some cases they'll have to

### Prabudeva Udayasooriyan [40:41]

Mm.

### Barath R. Bangalore [40:45]

put notes. So we'll do that.

### Prabudeva Udayasooriyan [40:47]

OK. Okay.

### Barath R. Bangalore [40:58]

So. I'll go through in detail with you, I guess probably after you take a look at it, we can look at that. They get the research done on the Delphi

### Prabudeva Udayasooriyan [41:03]

Mm.

### Barath R. Bangalore [41:05]

API.

### Prabudeva Udayasooriyan [41:07]

Mm. Okay.

### Barath R. Bangalore [41:10]

Yeah.

### Prabudeva Udayasooriyan [41:13]

OK, so in one more thing, the customer need a login thing here, or just he can come and see the direct.

### Barath R. Bangalore [41:22]

No, I think we need to make it really easy. So when they click that link, it should be already secured to come in

### Prabudeva Udayasooriyan [41:24]

Mm mm.

### Barath R. Bangalore [41:26]

here.

### Prabudeva Udayasooriyan [41:27]

Okay. So, we are not tracking.

### Barath R. Bangalore [41:29]

And we just need to think through that security, how many times can they log in, do things like that, we can come up with it.

### Prabudeva Udayasooriyan [41:34]

Mm. Mm.

### Barath R. Bangalore [41:42]

Okay, anything else?

### Sasindu Sandakalum [41:46]

In previous discussions, we talk about this multi persons related

### Prabudeva Udayasooriyan [41:48]

Yeah.

### Sasindu Sandakalum [41:55]

to this conference. So what kind of things we will give for them?

### Barath R. Bangalore [42:08]

When you say multipers, what do you mean by that?

### Sasindu Sandakalum [42:12]

I think in very first or second meetings we had that discussion. If there are multiple persons. If there is a multiple persons and there are preference related things, I add that to the requirements list.

### Barath R. Bangalore [42:32]

Yeah, that's a good point actually, and I'll tell you, put the don't lose track of that question actually. Let's bring that up in the next week because we need to think who can make changes to the B or request changes and who can approve. We need that, we need to confirm that.

### Sasindu Sandakalum [42:48]

Mm. Yeah, well.

### Barath R. Bangalore [42:51]

Who needs to, who can request because in the on the

### Sasindu Sandakalum [42:53]

But.

### Barath R. Bangalore [42:54]

client side we can have two or three people are involved in the meeting, right? So we need a process to understand that better.

### Prabudeva Udayasooriyan [43:03]

So, in this part of time, I'm just asking salesperson not going to

### Barath R. Bangalore [43:08]

No, it's handed over to conference services.

### Prabudeva Udayasooriyan [43:09]

come, this is C.S. C.S.C.S. Yeah.

### Barath R. Bangalore [43:12]

Yeah, yeah, CS.

### Prabudeva Udayasooriyan [43:15]

Mm.

### Sasindu Sandakalum [43:18]

Okay, Bob, so this is the pace one and the pace two, pace three of this related to that, what we call menu of the hotel and these kind of things, right?

### Barath R. Bangalore [43:31]

No, no, no, all this is part of phase one, menu and everything, because this BEO is choosing the menu.

### Sasindu Sandakalum [43:38]

Then, where are we showing that part?

### Barath R. Bangalore [43:38]

The. That should be in that review in the request stage.

### Sasindu Sandakalum [43:41]

Uhh. I didn't.

### Barath R. Bangalore [43:44]

That's how the BEO is created. BEO stands for Banquet Event Order, right?

### Sasindu Sandakalum [43:48]

Mhm.

### Barath R. Bangalore [43:49]

So all the choices of the menu, the hollow square,

### Sasindu Sandakalum [43:52]

Yeah.

### Barath R. Bangalore [43:53]

all those things are the choices they have in the setup from Delphi.

### Prabudeva Udayasooriyan [43:59]

This thing that.

### Sasindu Sandakalum [43:59]

Okay, okay.

### Barath R. Bangalore [44:00]

So yeah, yeah, all these things have to be pulled here, the menu, all those things have this. It's all in Delphi. We just need to pull it from Delphi.

### Prabudeva Udayasooriyan [44:07]

Mm.

### Barath R. Bangalore [44:08]

So we need to design the database because every hotel has a different database, different requests, or different setups, right? Or different options, I should say.

### Prabudeva Udayasooriyan [44:16]

So in this product, if a new option, we can't directly add a new option.

### Barath R. Bangalore [44:17]

So that needs.

### Prabudeva Udayasooriyan [44:21]

We only can. So, the existing one.

### Barath R. Bangalore [44:26]

And the new one should be notes. Say they want, you know, and again,

### Prabudeva Udayasooriyan [44:29]

Notes, yeah, yeah, yeah.

### Barath R. Bangalore [44:30]

say the option is hollow square, right?

### Prabudeva Udayasooriyan [44:32]

That's.

### Barath R. Bangalore [44:33]

They want to use a U-shaped table. Then they can put a note in here and say,

### Prabudeva Udayasooriyan [44:36]

Mm.

### Barath R. Bangalore [44:37]

I don't want any of the options you have. I want to change this.

### Prabudeva Udayasooriyan [44:40]

Okay.

### Barath R. Bangalore [44:42]

Yeah?

### Prabudeva Udayasooriyan [44:43]

Mhm. Okay.

### Barath R. Bangalore [44:48]

Okay, I'll tell you what, for the next thing, come back, go do the API setup, pull the API details from the Delphi,

### Prabudeva Udayasooriyan [44:54]

Mm.

### Barath R. Bangalore [44:54]

right, to get to the BO. You have the example of the BOs.

### Prabudeva Udayasooriyan [44:57]

Mm.

### Barath R. Bangalore [44:57]

So then we know all the different fields we have for the hotel Bardo that we can pull here.

### Prabudeva Udayasooriyan [45:03]

Okay.

### Barath R. Bangalore [45:03]

Do that, and then we'll talk again.

### Prabudeva Udayasooriyan [45:06]

OK, and also in this 1000, we have to design the background tables architecture.

### Fouzaan Mohammed Hussain [45:13]

Yep, I'll take care of that.

### Prabudeva Udayasooriyan [45:14]

And then?

### Barath R. Bangalore [45:15]

And that we'll have a discussion on that because it needs to be modular where we can go to multiple hotels, multiple hotel companies, etc.

### Prabudeva Udayasooriyan [45:20]

Mm. Yeah, and one more thing, why is just we are saying Auto Prajwal?

### Fouzaan Mohammed Hussain [45:26]

Is this a prototype?

### Barath R. Bangalore [45:26]

This is just because they logged in as hotel bardo, that's why.

### Prabudeva Udayasooriyan [45:30]

Okay.

### Barath R. Bangalore [45:32]

Because this is a hotel by hotel, this is not like a,

### Prabudeva Udayasooriyan [45:32]

Okay.

### Barath R. Bangalore [45:35]

you can't do multiple hotel. You can't, if one person oversees multiple hotel, they can, but the chances are very low.

### Prabudeva Udayasooriyan [45:41]

Okay.

### Barath R. Bangalore [45:43]

Is one team one hotel usually?

### Prabudeva Udayasooriyan [45:45]

Ohh.

### Barath R. Bangalore [45:46]

There may be cases like New York, you know, then sales you saw, you have one or two or three people for two hotels.

### Prabudeva Udayasooriyan [45:51]

Mm.

### Barath R. Bangalore [45:52]

But that will be low then, but still by hotel by hotel work.

### Prabudeva Udayasooriyan [45:59]

Nothing is in it. So, I did some prototype, just tell the to it did like this.

### Barath R. Bangalore [46:13]

No, we go through the details on this separately, Sasindu Prabudeva, sorry.

### Prabudeva Udayasooriyan [46:16]

Okay, Barath.

### Barath R. Bangalore [46:17]

But get the API from Delphi, pull all the information and be ready for that. Then I'll be ready after that.

### Prabudeva Udayasooriyan [46:21]

Mm. Okay.

### Barath R. Bangalore [46:30]

Good, we're all good then.

### Prabudeva Udayasooriyan [46:32]

Yes.

### Barath R. Bangalore [46:33]

Next steps, I guess Fouzaan, nothing much to do yet, right? You just have to, once you get the data, you know what the backend APIs you had to create.

### Fouzaan Mohammed Hussain [46:39]

Yep. I'll be good.

### Barath R. Bangalore [46:41]

OK. Alright, perfect.

### Prabudeva Udayasooriyan [46:42]

Yeah.

### Fouzaan Mohammed Hussain [46:43]

Alright, well, thank you.

### Barath R. Bangalore [46:45]

Thank you.

### Prabudeva Udayasooriyan [46:46]

Thank you, thank you.

### Sasindu Sandakalum [46:46]

Thanks, everyone. Bye.

### Barath R. Bangalore [46:48]

Prabudeva, I will miss the if we have the

### Prabudeva Udayasooriyan [46:49]

Yeah, Barath.

### Barath R. Bangalore [46:50]

Engineering call. Can we talk later on that?

### Prabudeva Udayasooriyan [46:55]

Engineering.

### Barath R. Bangalore [46:56]

Engineering, I might need a little more time.

### Prabudeva Udayasooriyan [46:58]

Play Viera. Okay.

### Barath R. Bangalore [47:01]

Is there no Engineering?

### Prabudeva Udayasooriyan [47:06]

Internal one.

### Barath R. Bangalore [47:07]

Yeah, internal. Yeah, we'll talk later. OK, I'll catch up with you later. OK,

### Prabudeva Udayasooriyan [47:09]

Yeah, okay, man.

### Barath R. Bangalore [47:11]

thanks.
