import Container from "../Container";

const AnnouncementBar = () => {
  return (
    <div className="bg-sky-blue text-ink">
      <Container className="flex min-h-9 items-center justify-center py-2 md:min-h-11">
        <p className="type-utility text-center">
          Furniture for everyday living.
        </p>
      </Container>
    </div>
  );
};

export default AnnouncementBar;