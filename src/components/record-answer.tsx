// /* eslint-disable @typescript-eslint/no-unused-vars */
// import { useAuth } from "@clerk/clerk-react";
// import {
//   CircleStop,
//   Loader,
//   Mic,
//   RefreshCw,
//   Save,
//   Video,
//   VideoOff,
//   WebcamIcon,
// } from "lucide-react";
// import { useEffect, useState } from "react";
// import useSpeechToText, { ResultType } from "react-hook-speech-to-text";
// import { useNavigate, useParams } from "react-router-dom";
// import WebCam from "react-webcam";
// import { TooltipButton } from "./tooltip-button";
// import { toast } from "sonner";
// import { chatSession } from "@/scripts";
// import { SaveModal } from "./save-modal";
// import {
//   addDoc,
//   collection,
//   getDocs,
//   query,
//   serverTimestamp,
//   where,
// } from "firebase/firestore";
// import { db } from "@/config/firebase.config";
// import { Button } from "./ui/button";
// import {
//   Dialog,
//   DialogContent,
//   DialogHeader,
//   DialogTitle,
//   DialogDescription,
//   DialogFooter,
// } from "@/components/ui/dialog";

// interface RecordAnswerProps {
//   question: { question: string; answer: string };
//   isWebCam: boolean;
//   setIsWebCam: (value: boolean) => void;
// }

// interface AIResponse {
//   ratings: number;
//   feedback: string;
// }

// export const RecordAnswer = ({
//   question,
//   isWebCam,
//   setIsWebCam,
// }: RecordAnswerProps) => {
//   const {
//     interimResult,
//     isRecording,
//     results,
//     startSpeechToText,
//     stopSpeechToText,
//   } = useSpeechToText({
//     continuous: true,
//     useLegacyResults: false,
//   });

//   const [userAnswer, setUserAnswer] = useState("");
//   const [isAiGenerating, setIsAiGenerating] = useState(false);
//   const [aiResult, setAiResult] = useState<AIResponse | null>(null);
//   const [open, setOpen] = useState(false);
//   const [loading, setLoading] = useState(false);

//   const { userId } = useAuth();
//   const { interviewId } = useParams();

//   const navigate = useNavigate();
//   const [confirmOpen, setConfirmOpen] = useState(false);

//   const handleSubmit = () => setConfirmOpen(true);

//   const confirmFinalSubmit = () => {
//     setConfirmOpen(false);
//     navigate("/generate");
//   };

//   const recordUserAnswer = async () => {
//     if (isRecording) {
//       stopSpeechToText();
//       if (userAnswer.length < 30) {
//         toast.error("Your answer should be more than 30 characters");
//         return;
//       }
//       setAiResult(
//         await generateResult(question.question, question.answer, userAnswer)
//       );
//     } else {
//       startSpeechToText();
//     }
//   };

//   const cleanJsonResponse = (responseText: string): AIResponse => {
//     try {
//       const cleaned = responseText.replace(/```json|```/g, "").trim();
//       return JSON.parse(cleaned);

//     } catch (error) {
//       throw new Error("Invalid JSON format: " + (error as Error)?.message);
//     }
//   };

//   const generateResult = async (
//     qst: string,
//     qstAns: string,
//     userAns: string
//   ): Promise<AIResponse> => {
//     setIsAiGenerating(true);
//     const prompt = `
//       Question: "${qst}"
//       User Answer: "${userAns}"
//       Correct Answer: "${qstAns}"
//       Provide a rating (1-10) and feedback as JSON with "ratings" (number) and "feedback" (string).`;
//     try {
//       const aiResult = await chatSession.sendMessage(prompt);
//       return cleanJsonResponse(aiResult.response.text());
//     } catch (error) {
//       toast.error("An error occurred while generating feedback.");
//       return { ratings: 0, feedback: "Unable to generate feedback" };
//     } finally {
//       setIsAiGenerating(false);
//     }
//   };

//   const recordNewAnswer = () => {
//     setUserAnswer("");
//     stopSpeechToText();
//     startSpeechToText();
//   };

//   const saveUserAnswer = async () => {
//     if (!aiResult) return;
//     setLoading(true);
//     try {
//       const existingAnswers = await getDocs(
//         query(
//           collection(db, "userAnswers"),
//           where("userId", "==", userId),
//           where("mockIdRef", "==", interviewId),
//           where("question", "==", question.question)
//         )
//       );
//       if (!existingAnswers.empty) {
//         toast.info("You have already answered this question.");
//         return;
//       }
//       await addDoc(collection(db, "userAnswers"), {
//         mockIdRef: interviewId,
//         question: question.question,
//         correct_ans: question.answer,
//         user_ans: userAnswer,
//         feedback: aiResult.feedback,
//         rating: aiResult.ratings,
//         userId,
//         createdAt: serverTimestamp(),
//       });
//       toast.success("Your answer has been saved.");
//     } catch (error) {
//       toast.error("An error occurred while saving your answer.");
//     } finally {
//       setLoading(false);
//       setOpen(false);
//     }
//   };

//   useEffect(() => {
//     setUserAnswer(
//       results
//         .filter((r): r is ResultType => typeof r !== "string")
//         .map((r) => r.transcript)
//         .join(" ")
//     );
//   }, [results]);

//   return (
//     <div className="w-full flex flex-col items-center gap-8 mt-4">
//       <SaveModal
//         isOpen={open}
//         onClose={() => setOpen(false)}
//         onConfirm={saveUserAnswer}
//         loading={loading}
//       />
//       <div className="w-full h-[400px] md:w-96 flex flex-col items-center justify-center border p-4 bg-gray-50 rounded-md">
//         {isWebCam ? (
//           <WebCam
//             className="w-full h-full object-cover rounded-md"
//             onUserMedia={() => setIsWebCam(true)}
//             onUserMediaError={() => setIsWebCam(false)}
//           />
//         ) : (
//           <WebcamIcon className="min-w-24 min-h-24 text-muted-foreground" />
//         )}
//       </div>
//       <div className="flex itece justify-center gap-3">
//         <TooltipButton
//           content={isWebCam ? "Turn Off" : "Turn On"}
//           icon={
//             isWebCam ? (
//               <VideoOff className="min-w-5 min-h-5" />
//             ) : (
//               <Video className="min-w-5 min-h-5 text-white" />
//             )
//           }
//           onClick={() => setIsWebCam(!isWebCam)}
//         />
//         <TooltipButton
//           content={isRecording ? "Stop Recording" : "Start Recording"}
//           icon={
//             isRecording ? (
//               <CircleStop className="text-white" />
//             ) : (
//               <Mic className="text-white" />
//             )
//           }
//           onClick={recordUserAnswer}
//         />
//         <TooltipButton
//           content="Record Again"
//           icon={<RefreshCw className="min-w-5 min-h-5 text-white" />}
//           onClick={recordNewAnswer}
//         />

//         <TooltipButton
//           content="Save Result"
//           icon={
//             isAiGenerating ? (
//               <Loader className="animate-spin text-white" />
//             ) : (
//               <Save className="text-white" />
//             )
//           }
//           onClick={() => setOpen(true)}
//           disabled={!aiResult}
//         />
//         <Button onClick={handleSubmit}>Submit</Button>
//         <Dialog open={confirmOpen} onOpenChange={setConfirmOpen}>
//           <DialogContent>
//             <DialogHeader>
//               <DialogTitle>Submit Answer</DialogTitle>
//             </DialogHeader>
//             <DialogFooter>
//               <Button variant="outline" onClick={() => setConfirmOpen(false)}>
//                 Cancel
//               </Button>
//               <Button
//                 onClick={confirmFinalSubmit}
//                 className="bg-red-600 text-white"
//               >
//                 Confirm
//               </Button>
//             </DialogFooter>
//           </DialogContent>
//         </Dialog>
//       </div>
//       <div className="w-full p-4 border rounded-md bg-gray-50">
//         <h2>Your Answer:</h2>
//         <p>{userAnswer || "Start recording to see your answer here"}</p>
//       </div>
//     </div>
//   );
// };
/* eslint-disable @typescript-eslint/no-unused-vars */
// import { useAuth } from "@clerk/clerk-react";
// import {
//   CircleStop,
//   Loader,
//   Mic,
//   RefreshCw,
//   Save,
//   Video,
//   VideoOff,
//   WebcamIcon,
// } from "lucide-react";
// import { useEffect, useState } from "react";
// import useSpeechToText, { ResultType } from "react-hook-speech-to-text";
// import { useNavigate, useParams } from "react-router-dom";
// import WebCam from "react-webcam";
// import { TooltipButton } from "./tooltip-button";
// import { toast } from "sonner";
// import { chatSession } from "@/scripts";
// import { SaveModal } from "./save-modal";
// import { doc, updateDoc } from "firebase/firestore";


// import {
//   addDoc,
//   collection,
//   getDocs,
//   query,
//   serverTimestamp,
//   where,
// } from "firebase/firestore";
// import { db } from "@/config/firebase.config";
// import { Button } from "./ui/button";


// import {
//   Dialog,
//   DialogContent,
//   DialogHeader,
//   DialogTitle,
//   DialogFooter,
// } from "@/components/ui/dialog";

// interface RecordAnswerProps {
//   question: { question: string; answer: string };
//   isWebCam: boolean;
//   setIsWebCam: (value: boolean) => void;
// }

// interface AIResponse {
//   ratings: number;
//   feedback: string;
// }

// export const RecordAnswer = ({
//   question,
//   isWebCam,
//   setIsWebCam,
// }: RecordAnswerProps) => {
//   const {
//     interimResult,
//     isRecording,
//     results,
//     startSpeechToText,
//     stopSpeechToText,
//   } = useSpeechToText({
//     continuous: true,
//     useLegacyResults: false,
//   });

//   const [userAnswer, setUserAnswer] = useState("");
//   const [isAiGenerating, setIsAiGenerating] = useState(false);
//   const [aiResult, setAiResult] = useState<AIResponse | null>(null);
//   const [open, setOpen] = useState(false);
//   const [loading, setLoading] = useState(false);

//   const { userId } = useAuth();
//   const { interviewId } = useParams();

//   const navigate = useNavigate();
//   const [confirmOpen, setConfirmOpen] = useState(false);

//   const handleSubmit = () => setConfirmOpen(true);

//   const confirmFinalSubmit = () => {
//     console.log("Final Submitted Data:", {
//     question: question.question,
//     correctAnswer: question.answer,
//     userAnswer: userAnswer,
//     aiResult: aiResult,
//   });
//     setConfirmOpen(false);
//     navigate("/generate");
//   };

//   // const recordUserAnswer = async () => {
//   //   if (isRecording) {
//   //     stopSpeechToText();

//   //     if (userAnswer.length < 30) {
//   //       toast.error("Your answer should be more than 30 characters");
//   //       return;
//   //     }

//   //     setAiResult(
//   //       await generateResult(question.question, question.answer, userAnswer)
//   //     );
//   //   } else {
//   //     startSpeechToText();
//   //   }
//   // };
//   const recordUserAnswer = async () => {
//   if (isRecording) {
//     stopSpeechToText();

//     setTimeout(async () => {
//       const trimmed = userAnswer.trim();

//       if (trimmed.length < 30) {
//         toast.error("Your answer should be more than 30 characters");
//         return;
//       }

//       setAiResult(
//         await generateResult(question.question, question.answer, trimmed)
//       );
//     }, 300);
//   } else {
//     startSpeechToText();
//   }
// };


//   // const cleanJsonResponse = (responseText: string): AIResponse => {
//   //   try {
//   //     const cleaned = responseText.replace(/```json|```/g, "").trim();
//   //     return JSON.parse(cleaned);
//   //   } catch (error) {
//   //     throw new Error("Invalid JSON format: " + (error as Error)?.message);
//   //   }
//   // };
//   const cleanJsonResponse = (text: string): AIResponse => {
//   const jsonMatch = text.match(/\{[\s\S]*\}/);
//   if (!jsonMatch) throw new Error("JSON not found!");

//   return JSON.parse(jsonMatch[0]);
// };


//   const generateResult = async (
//     qst: string,
//     qstAns: string,
//     userAns: string
//   ): Promise<AIResponse> => {
//     setIsAiGenerating(true);

//     const prompt = `
//       Question: "${qst}"
//       User Answer: "${userAns}"
//       Correct Answer: "${qstAns}"
//       Provide a rating (1-10) and feedback as JSON with "ratings" (number) and "feedback" (string).
//     `;

//     try {
//       const aiResult = await chatSession.sendMessage(prompt);
//       return cleanJsonResponse(aiResult.response.text());
//     } catch (error) {
//       toast.error("An error occurred while generating feedback.");
//       return { ratings: 0, feedback: "Unable to generate feedback" };
//     } finally {
//       setIsAiGenerating(false);
//     }
//   };

//   const recordNewAnswer = () => {
//     setUserAnswer("");
//     stopSpeechToText();
//     startSpeechToText();
//     setAiResult(null);
//   };

//   const saveUserAnswer = async () => {
//     if (!aiResult) {
//       toast.error("AI feedback not generated yet!");
//       return;
//     }

//     setLoading(true);

//     try {
//       const existingAnswers = await getDocs(
//         query(
//           collection(db, "userAnswers"),
//           where("userId", "==", userId),
//           where("mockIdRef", "==", interviewId),
//           where("question", "==", question.question)
//         )
//       );

//       // if (!existingAnswers.empty) {
//       //   toast.info("You have already answered this question.");
//       //   return;
//       // }
//       if (!existingAnswers.empty) {
//   const docId = existingAnswers.docs[0].id;

//   await updateDoc(doc(db, "userAnswers", docId), {
//     user_ans: userAnswer.trim(),

//     feedback: aiResult.feedback,
//     rating: aiResult.ratings,
//     updatedAt: serverTimestamp()
//   });

//   toast.success("Your answer was updated!");
//   return;
// }


//       await addDoc(collection(db, "userAnswers"), {
//         mockIdRef: interviewId,
//         question: question.question,
//         correct_ans: question.answer,
//         user_ans: userAnswer,
//         feedback: aiResult.feedback,
//         rating: aiResult.ratings,
//         userId,
//         createdAt: serverTimestamp(),
//       });

//       toast.success("Your answer has been saved.");
//     } catch (error) {
//       toast.error("An error occurred while saving your answer.");
//     } finally {
//       setLoading(false);
//       setOpen(false);
//     }
//   };

//   useEffect(() => {
//     setUserAnswer(
//       results
//         .filter((r): r is ResultType => typeof r !== "string")
//         .map((r) => r.transcript)
//         .join(" ")
//     );
//   }, [results]);

//   return (
//     <div className="w-full flex flex-col items-center gap-8 mt-4">
//       <SaveModal
//         isOpen={open}
//         onClose={() => setOpen(false)}
//         onConfirm={saveUserAnswer}
//         loading={loading}
//       />

//       <div className="w-full h-[400px] md:w-96 flex flex-col items-center justify-center border p-4 bg-gray-50 rounded-md">
//         {isWebCam ? (
//           <WebCam
//             className="w-full h-full object-cover rounded-md"
//             onUserMedia={() => setIsWebCam(true)}
//             onUserMediaError={() => setIsWebCam(false)}
//           />
//         ) : (
//           <WebcamIcon className="min-w-24 min-h-24 text-muted-foreground" />
//         )}
//       </div>

//       <div className="flex items-center justify-center gap-3">
//         <TooltipButton
//           content={isWebCam ? "Turn Off" : "Turn On"}
//           icon={
//             isWebCam ? (
//               <VideoOff className="min-w-5 min-h-5" />
//             ) : (
//               <Video className="min-w-5 min-h-5 text-white" />
//             )
//           }
//           onClick={() => setIsWebCam(!isWebCam)}
//         />

//         <TooltipButton
//           content={isRecording ? "Stop Recording" : "Start Recording"}
//           icon={
//             isRecording ? (
//               <CircleStop className="text-white" />
//             ) : (
//               <Mic className="text-white" />
//             )
//           }
//           onClick={recordUserAnswer}
//         />

//         <TooltipButton
//           content="Record Again"
//           icon={<RefreshCw className="min-w-5 min-h-5 text-white" />}
//           onClick={recordNewAnswer}
//         />

//         <TooltipButton
//           content="Save Result"
//           icon={
//             isAiGenerating ? (
//               <Loader className="animate-spin text-white" />
//             ) : (
//               <Save className="text-white" />
//             )
//           }
//           disabled={!aiResult} 
//           onClick={() => {
//             if (!aiResult) {
//               toast.error("Please wait for AI feedback...");
//               return;
//             }
//             setOpen(true);
//           }}
//         />

//         <Button onClick={handleSubmit}>Submit</Button>
         

//         <Dialog open={confirmOpen} onOpenChange={setConfirmOpen}>
//           <DialogContent>
//              <DialogHeader>
//               <DialogTitle>Submit Answer</DialogTitle>
//            </DialogHeader>
//              <DialogFooter>
//               <Button variant="outline" onClick={() => setConfirmOpen(false)}>
//                 Cancel
//               </Button>
//                <Button
//                onClick={confirmFinalSubmit}
//                 className="bg-red-600 text-white"
//               >
//                 Confirm
//               </Button>
//             </DialogFooter>
//           </DialogContent>
//         </Dialog>
//       </div>

//        <div className="w-full p-4 border rounded-md bg-gray-50">
//          <h2>Your Answer:</h2>
//          <p>{userAnswer || "Start recording to see your answer here"}</p>
//       </div>     </div>
//   );
// };
// // /* eslint-disable @typescript-eslint/no-unused-vars */
// /* eslint-disable @typescript-eslint/no-unused-vars */

import { useAuth } from "@clerk/clerk-react";
import {
  CircleStop,
  Loader,
  Mic,
  RefreshCw,
  Save,
  Video,
  VideoOff,
  WebcamIcon,
} from "lucide-react";
import { useEffect, useState } from "react";
import useSpeechToText, { ResultType } from "react-hook-speech-to-text";
import { useNavigate, useParams } from "react-router-dom";
import WebCam from "react-webcam";
import { TooltipButton } from "./tooltip-button";
import { toast } from "sonner";
import { chatSession } from "@/scripts";

import {
  addDoc,
  collection,
  doc,
  getDocs,
  query,
  serverTimestamp,
  updateDoc,
  where,
} from "firebase/firestore";
import { db } from "@/config/firebase.config";
import { Button } from "./ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";

interface RecordAnswerProps {
  question: { question: string; answer: string };
  isWebCam: boolean;
  setIsWebCam: (value: boolean) => void;
}

interface AIResponse {
  ratings: number;
  feedback: string;
}

export const RecordAnswer = ({
  question,
  isWebCam,
  setIsWebCam,
}: RecordAnswerProps) => {
  const {
    interimResult,
    isRecording,
    results,
    startSpeechToText,
    stopSpeechToText,
  } = useSpeechToText({
    continuous: true,
    useLegacyResults: false,
  });

  const [userAnswer, setUserAnswer] = useState("");
  const [isAiGenerating, setIsAiGenerating] = useState(false);
  const [aiResult, setAiResult] = useState<AIResponse | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  const { userId } = useAuth();
  const { interviewId } = useParams();
  const navigate = useNavigate();

  // ---------------- CLEAN AI JSON ----------------
  const cleanJson = (txt: string): AIResponse => {
    const jsonMatch = txt.match(/\{[\s\S]*\}/);
    if (!jsonMatch) return { ratings: 0, feedback: txt };

    try {
      const parsed = JSON.parse(jsonMatch[0]);
      return {
        ratings: parsed.ratings ?? parsed.rating ?? 0,
        feedback: parsed.feedback ?? parsed.message ?? "",
      };
    } catch {
      return { ratings: 0, feedback: txt };
    }
  };

  // ---------------- GENERATE FEEDBACK ----------------
  const generateFeedback = async (
    q: string,
    correct: string,
    user: string
  ): Promise<AIResponse> => {
    const prompt = `
Question: "${q}"
User Answer: "${user}"
Correct Answer: "${correct}"

Return STRICT JSON:
{
  "ratings": number (1-10),
  "feedback": "short feedback"
}
`;

    setIsAiGenerating(true);
    try {
      const gem = await chatSession.sendMessage(prompt);
      const raw = gem.response.text();
      return cleanJson(raw);
    } finally {
      setIsAiGenerating(false);
    }
  };

  // ---------------- START / STOP RECORD ----------------
  const recordUserAnswer = () => {
    if (isRecording) {
      stopSpeechToText();
      setTimeout(async () => {
        if (userAnswer.trim().length < 30) {
          toast.error("Your answer should be at least 30 characters.");
          return;
        }
        const res = await generateFeedback(
          question.question,
          question.answer,
          userAnswer.trim()
        );
        setAiResult(res);
        toast.success("AI feedback generated");
      }, 300);
    } else {
      setAiResult(null);
      startSpeechToText();
    }
  };

  // ---------------- SAVE ANSWER ----------------
  const saveAnswer = async (): Promise<boolean> => {
    if (!aiResult) {
      toast.error("AI feedback is missing.");
      return false;
    }
    if (!userId) {
      toast.error("User not logged in.");
      return false;
    }
    if (!interviewId) {
      toast.error("Invalid interview ID.");
      return false;
    }

    setLoading(true);
    try {
      const qSnap = await getDocs(
        query(
          collection(db, "userAnswers"),
          where("userId", "==", userId),
          where("mockIdRef", "==", interviewId),
          where("question", "==", question.question)
        )
      );

      if (!qSnap.empty) {
        const docId = qSnap.docs[0].id;
        await updateDoc(doc(db, "userAnswers", docId), {
          user_ans: userAnswer.trim(),
          rating: aiResult.ratings,
          feedback: aiResult.feedback,
          updatedAt: serverTimestamp(),
        });
      } else {
        await addDoc(collection(db, "userAnswers"), {
          userId,
          mockIdRef: interviewId,
          question: question.question,
          correct_ans: question.answer,
          user_ans: userAnswer.trim(),
          rating: aiResult.ratings,
          feedback: aiResult.feedback,
          createdAt: serverTimestamp(),
        });
      }

      return true;
    } catch (err) {
      console.log(err);
      toast.error("Failed to save answer.");
      return false;
    } finally {
      setLoading(false);
    }
  };

  // ---------------- SUBMIT ----------------
  const confirmSubmit = async () => {
    if (!aiResult) {
      if (userAnswer.trim().length < 30) {
        toast.error("Answer too short.");
        return;
      }
      const res = await generateFeedback(
        question.question,
        question.answer,
        userAnswer.trim()
      );
      setAiResult(res);
    }

    const saved = await saveAnswer();
    if (saved) {
      navigate(`/generate/feedback/${interviewId}`);
    }
  };

  // ---------------- LIVE TRANSCRIPT ----------------
  useEffect(() => {
    const txt = results
      .filter((r): r is ResultType => typeof r !== "string")
      .map((r) => r.transcript)
      .join(" ");

    setUserAnswer(txt);
  }, [results]);

  return (
    <div className="w-full flex flex-col items-center gap-8 mt-4">
      {/* Webcam */}
      <div className="w-full h-[400px] md:w-96 flex items-center justify-center border p-4 bg-gray-50 rounded-md">
        {isWebCam ? (
          <WebCam className="w-full h-full object-cover rounded-md" />
        ) : (
          <WebcamIcon className="min-w-24 min-h-24" />
        )}
      </div>

      {/* Buttons */}
      <div className="flex items-center gap-3">
        <TooltipButton
          content={isWebCam ? "Turn Off" : "Turn On"}
          icon={isWebCam ? <VideoOff /> : <Video />}
          onClick={() => setIsWebCam(!isWebCam)}
        />

        <TooltipButton
          content={isRecording ? "Stop" : "Record"}
          icon={isRecording ? <CircleStop /> : <Mic />}
          onClick={recordUserAnswer}
        />

        <TooltipButton
          content="Record Again"
          icon={<RefreshCw />}
          onClick={() => {
            stopSpeechToText();
            setAiResult(null);
            setUserAnswer("");
            setTimeout(() => startSpeechToText(), 200);
          }}
        />

        <Button onClick={() => setConfirmOpen(true)}>Submit</Button>

        {/* Submit Dialog */}
        <Dialog open={confirmOpen} onOpenChange={setConfirmOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Submit Answer?</DialogTitle>
              <DialogDescription>
                Your answer & AI feedback will be saved.
              </DialogDescription>
            </DialogHeader>

            <DialogFooter>
              <Button variant="outline" onClick={() => setConfirmOpen(false)}>
                Cancel
              </Button>
              <Button
                onClick={confirmSubmit}
                disabled={isAiGenerating || loading}
              >
                Confirm
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {/* Display Answer & Feedback */}
      <div className="w-full p-4 border rounded-md bg-gray-50">
        <h2>Your Answer:</h2>
        <p>{userAnswer || "Start recording to see your answer here."}</p>

        {aiResult && (
          <div className="mt-4 p-3 border rounded bg-white">
            <h3 className="font-semibold">
              AI Feedback ({aiResult.ratings}/10)
            </h3>
            <p>{aiResult.feedback}</p>
          </div>
        )}
      </div>
    </div>
  );
};
