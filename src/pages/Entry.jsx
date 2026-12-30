import React from "react";
import { useParams } from "react-router-dom";
import { usePrompts } from "../hooks/usePrompts";
import { Back, Result, Card } from "../components/ui";
import DeleteRow from "../components/DeleteRow";
import PromptForm from "../components/PromptForm";
export default function Entry({ edit }) {
  const { id } = useParams(),
    state = usePrompts(id);
  return (
    <div className="single">
      <Back />
      <Result state={state}>
        {(item) =>
          edit ? (
            <PromptForm item={item} />
          ) : (
            <>
              <Card detail item={item} onChange={state.replace} />
              <DeleteRow id={id} />
            </>
          )
        }
      </Result>
    </div>
  );
}
