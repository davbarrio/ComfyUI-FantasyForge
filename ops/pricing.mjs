export const gemma='@cf/google/gemma-4-26b-a4b-it'
export const granite='@cf/ibm-granite/granite-4.0-h-micro'
export function reservation(model,inputTokens,outputTokens){
 // The previous Pages deployment only sends its existing fixed ceiling.
 if(model===granite)return 18
 if(model!==gemma||!Number.isInteger(inputTokens)||inputTokens<512||inputTokens>5512||![192,320,960].includes(outputTokens))throw Error('Invalid token bounds')
 return Math.ceil((inputTokens*9091+outputTokens*27273)/1e6)
}
