import { useEffect, useState } from "react";
import { getCategoryScore } from "../services/db";
import PieChart from "../components/PieChart";
import AlertMessage from "../components/AlertMessage";
import { Button } from "react-bootstrap";
import { exportRankingDataToPDF } from "../services/export";

const RankingCategorias = () => {
  const [score, setScore] = useState([]);

  document.title = "Ranking Categorias";

  useEffect(() => {
    async function run() {
      const scoreData = await getCategoryScore();
      setScore(scoreData);
    }

    run();
  }, []);

  const handlerPdf = () => {
    exportRankingDataToPDF(score);
  };

  return (
    <div style={{ height: "100vh" }}>
      <h2 className="text-center">Ranking de categorias</h2>
      <h3>
        En esta seccion vas a poder hacer el seguimiento de los puntajes
        acumulados de las categorias participantes
      </h3>
      <hr />
      <div>
        <Button
          className="mb-3 mt-3"
          variant="danger"
          onClick={handlerPdf}
          disabled={score.length == 0}
        >
          Exportar a PDF
        </Button>
        {score.length !== 0 ? (
          score.map((s, i) => {
            return (
              <div key={i}>
                <h3>{s.category}</h3>
                <PieChart data={s.score} />
                <hr />
              </div>
            );
          })
        ) : (
          <AlertMessage
            color={"info"}
            message={
              "No se registran puntajes o la cantidad es insuficiente para realizar el calculo"
            }
          />
        )}
      </div>
    </div>
  );
};

export default RankingCategorias;
