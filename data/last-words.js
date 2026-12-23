// What is said at an execution (game/execution.js). One line = one message: ours = last words of an ally, strangers = of a pilot who never joined, after = one of the others when it is done
const list = text => text.trim().split('\n');
export const ours = list(`
I flew behind you the whole way. I thought that was the safe place.
You had my back. I never thought to ask what you were holding.
So this is the formation. I did wonder why everybody was facing me.
I would have done it myself, you know. You only had to ask.
I kept you a seat at the table. Give it to somebody kind.
Was it something I said? I say so many things.
Look at me when you do it. You owe me that much.
I learned that roll from you. I will not use it now.
Tell the others I was brave. Tell them quickly, before I am not.
We counted the stars together. I let you win.
I know every one of these engines by its sound. Even now.
My guns are cold. I would never point them at you.
I forgive you. That is the worst thing I can do to you.
I still have your spare key. Come and take it, I suppose.
`);
export const strangers = list(`
I only stopped here to look at the planet.
You do not even know my name. It is a good name.
There is nothing in my hold but letters. Please read one.
Somebody is waiting for me. She will leave the light on.
All this empty space, and you needed mine.
I answered your call because you sounded lonely.
I am not anybody's enemy. I never got around to it.
Wait. Let me turn the radio off. She should not hear this.
I was nearly home. You can see it from here, the small blue one.
So that is what you use the guns for.
`);
export const after = list(`
Nobody talks on the way home.
I was owed a sandwich. I do not want it any more.
We are the good ones. Somebody say it.
I aimed to miss. I think we all did.
Which one of us is next?
I am turning my radio off for a while.
Do not write this down.
That was one of ours. That was one of ours.
Keep the formation. Do not look at the gap.
I hope you knew something we did not.
`);
export const joins = list(`
All right. I was tired of flying alone anyway.
With you? Fine. But I choose the music.
Falling in behind you. It is warmer there.
I had plans today. They were not good plans.
You will not regret it. I might, but you will not.
Finally. I have been practising my formation face.
Count me in. Somebody should count us, really.
I follow you now. Please know where you are going.
`);
